// native/web/camera.mjs with stand-ins for the page, whose getUserMedia answers when the test
// says: a camera changed or unmounted before the browser answers.
import assert from 'node:assert';
const element = () => ({style: {}, append() {}, remove() {}, addEventListener() {}});
globalThis.window = globalThis;
globalThis.document = {createElement: element, body: {append() {}}};
let asked = [];
const stream = () => ({stopped: false, getTracks() { return [{stop: () => { this.stopped = true; }}]; }, getVideoTracks() { return []; }});
Object.defineProperty(globalThis, 'navigator', {configurable: true, value: {mediaDevices: {
  getUserMedia: () => new Promise(resolve => asked.push(resolve)), enumerateDevices: async () => [], addEventListener() {}}}});
const {setup} = await import('../../native/web/camera.mjs');
let factory;
setup({emit() {}, registerView(name, made) { factory = made; }});
const turn = () => new Promise(resolve => setTimeout(resolve, 1));

let view = factory.create();
await turn();
view.set('facing', 'front');
const back = stream(), front = stream();
asked[1](front);
await turn();
asked[0](back);
await turn();
assert(view.element.srcObject === front && !front.stopped && back.stopped, 'the camera asked for last shows, the other is off');
view.dispose();
assert(front.stopped, 'unmounted, the camera is off');

asked = [];
view = factory.create();
await turn();
view.dispose();
const late = stream();
asked[0](late);
await turn();
assert(late.stopped, 'unmounted before the answer, the camera is off');
view = factory.create();
view.dispose();
await turn();
assert(asked.length === 1, 'unmounted at once, no camera is asked for');
console.log('PASS camera web');
