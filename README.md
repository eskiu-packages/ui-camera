<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/eskiu-lang/eskiu/main/assets/logo-dark.svg">
    <img src="https://raw.githubusercontent.com/eskiu-lang/eskiu/main/assets/logo-light.svg" alt="Eskiu logo" width="72">
  </picture>
</p>

<h2 align="center">camera</h2>
<p align="center">Photos for apps on eskiu-packages/ui: the library, the camera and a live view.</p>
<p align="center"><sub>Part of the <a href="https://github.com/eskiu-lang">Eskiu</a> project</sub></p>
<p align="center">
  <a href="https://eskiu-lang.org/ui.html">eskiu-lang.org/ui</a> &nbsp;&middot;&nbsp;
  <a href="#use-it">Use it</a> &nbsp;&middot;&nbsp;
  <a href="examples/snap">Example</a> &nbsp;&middot;&nbsp;
  <a href="https://github.com/eskiu-packages/ui">ui</a>
</p>

<p align="center">
  <a href="https://github.com/eskiu-packages/ui-camera/actions/workflows/ci.yml"><img src="https://github.com/eskiu-packages/ui-camera/actions/workflows/ci.yml/badge.svg" alt="CI"></a>
  <img src="https://img.shields.io/badge/version-0.3.0-6448d4" alt="Version 0.3.0">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
</p>

---

An app picks a photo from the library, takes one with the system's camera, or shows the camera
live in a `CameraView` and captures what it shows. Each photo comes back as a JPEG file that
`Image` shows: upright, at most 2048 pixels on its longer side, in the app's cache directory
(a `blob:` URL on the web).

| Platform | Library | System camera | Live view, capture, frames |
|---|---|---|---|
| iOS | yes | yes | yes |
| Android | yes | yes | yes |
| Web | a file input | a file input with `capture` | yes |
| macOS | an open panel | no (`PhotoUnavailable`) | yes |
| Linux | a file dialog | no (`PhotoUnavailable`) | no (`PhotoUnavailable`, no frames) |
| Windows | an open dialog | no (`PhotoUnavailable`) | no (`PhotoUnavailable`, no frames) |

[docs/README.md](docs/README.md#platforms) has the details.

![The Snap example: the photo library on iOS, the live camera with photos taken on Android, and the same in a browser](assets/snap.png)

## Add it

In an app made with `ui new`:

```bash
eskiuc add camera --git https://github.com/eskiu-packages/ui-camera --rev v0.3.0
```

Its `ui.toml` brings AVFoundation and PhotosUI with a camera usage text on iOS, AVFoundation
and a camera usage text on macOS, and the camera permission on Android. Put your own text in the app's `ui.toml`, which wins over the package's:

```toml
[ios.plist]
NSCameraUsageDescription = "Scans the receipts you add"
```

## Use it

```eskiu
import <camera>;

List<String> photos;

void Shoot() {
    Column(Style{padding: 20, gap: 12}) {
        use_photos(void(Photo photo) {
            if (photo.status != PhotoReady) { return; }
            String path;
            String_from(&path, photo.path);   // borrowed for the call: keep a copy
            photos.push(path);
        });
        CameraView(Style{height: 360, radius: 20}, false);
        Button("Take a photo") { camera_capture(); }
        Button("Choose from the library") { camera_pick_photo(); }
    }
}
```

| Name | What it is |
|---|---|
| `use_photos(fn(Photo))` | Each photo, or failure, that a picker, the camera or a capture hands back while the scope is mounted. Mount one per screen. |
| `Photo` | `status`, and when it is `PhotoReady` the file's `path` (borrowed for the call), `width` and `height` in pixels. |
| `PhotoStatus` | `PhotoReady`, `PhotoCancelled`, `PhotoDenied` (no camera permission), `PhotoUnavailable` (no camera, as on a simulator) or `PhotoFailed`. |
| `camera_supported()` | Whether there is a camera to show here (false on the iOS simulator, a browser without `getUserMedia`, a Mac without a camera, Linux and Windows), before a `CameraView` mounts. |
| `camera_pick_photo()` | The system's photo picker; it needs no permission. |
| `camera_take_photo()` | The system's camera app. |
| `CameraView(Style, bool front)` | The camera, live, filling its box (cropped): the back camera, or the front one. The first one mounted asks for the camera permission. |
| `camera_capture()` | What the mounted `CameraView` shows now, as a photo. |
| `camera_devices(List<CameraDevice>*)` | The cameras: each one's `id`, `name` and `kind` (`CameraKindFront`, `CameraKindBack`, `CameraKindBuiltIn`, `CameraKindExternal`, `CameraKindContinuity`, `CameraKindDeskView` or `CameraKindUnknown`). Free them with `camera_devices_free`. [Choosing a camera](docs/README.md#choosing-a-camera). |
| `CameraDeviceView(Style, string id)` | A `CameraView` of the camera with that id (a Mac's USB camera, an iPhone's Continuity Camera, a phone's ultra-wide lens). |
| `use_camera_frames(CameraFrameOptions, fn(*CameraFrame))` | The `CameraView`'s live frames, borrowed by pointer for the call: YUV planes (RGBA on the web), newest frame wins. The handler runs on the UI thread: copy the frame (`copy_to`) and convert it on a worker. See [Live frames](docs/frames.md). |

> **Frames run on the UI thread.** `use_camera_frames`' handler blocks the interface while it
> runs. Converting a 1080p frame to RGBA there (two million pixels, slower still in a `ui
> serve` build, which compiles the app at `-O0`) freezes the app: copy the frame with
> `CameraFrame_copy_to` and do the work on a thread of your own, or ask for a smaller size.
> [The pattern](docs/frames.md#threads).

## Status

ui-camera is in Preview, as ui's device packages are (ui's
[docs/stability.md](https://github.com/eskiu-packages/ui/blob/main/docs/stability.md)): `eskiuc
test` checks it against stand-ins for the platform, not on devices, and its API may still change
in a minor release.

It works on iOS, Android, the web and macOS. The native Linux and Windows hosts have the
library only: there the live camera works only in a `--webview` build, which uses the
browser's `getUserMedia`. Where there is no camera, `camera_supported()` is false before
anything mounts, and `CameraView`, `camera_take_photo` and `camera_capture` answer
`PhotoUnavailable` through `use_photos` rather than failing silently.

## Documentation

- [Live frames](docs/frames.md): `use_camera_frames`, formats, conversion to RGBA
- [Platforms](docs/README.md#platforms)
- [The example](docs/README.md#the-example)
- [Tests](docs/README.md#tests)
- [API reference](docs/api.md): every public function and type

## License

MIT
