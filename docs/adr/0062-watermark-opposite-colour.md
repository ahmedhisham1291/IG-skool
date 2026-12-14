# 0062 The username over the video takes the opposite colour of the picture

- Status: replaced by [0065](0065-watermark-faint-corners.md)
- Date: 2026-12-14
- Work item: W58

## Context

The kid's username floats over the lesson video to deter recording. White text could not be seen on the light lesson frames. An ink chip (W57) made it readable, but the owner rejected it and set the rule: the name takes the opposite colour of whatever is under it, black over white, white over black, yellow over blue.

## Decision

- White letters drawn with a `difference` blend (React Native `mixBlendMode`, CSS `mix-blend-mode`) become the exact inverse of each pixel under them, at every moment and every position.
- Close to mid-grey the inverse is close to the picture itself (sky `#3498DB` gives `#CB6724`, 1.21:1). A 1-point ink ring outside the letters, drawn normally and masked away from the letters, keeps every lesson colour at 4.5:1 or better on at least one edge of each letter.
- Android draws video on a SurfaceView, which views cannot blend with. Where blending is available (Android 10 and later), the player uses `surfaceType="textureView"`.
- Android 9 and older cannot blend. There the letters take the opposite of what is known to be under them: white until the first frame (the dark player), ink after it (the paper lesson frames). This is an approximation and is labelled as one.
- Both layers are direct children of the video frame, because React Native blends a view only with its siblings in the same stacking context.

## Options considered

- An ink halo or text shadow: not the owner's rule, and a glow does not fit the design.
- Tone data from the lesson pipeline (one tone per scene, read by the app): needed only where blending is impossible, which is now only Android 9 and older. Not built.
- A second blended layer: any continuous inversion has a grey point where text and picture meet, so only a separate normal-blend edge (the ring) fixes mid-tones.

## Consequences

- It is JavaScript only and reaches installed builds by an over-the-air update.
- TextureView costs some battery and frame-timing accuracy on Android. It would also rule out secure DRM output: revisit this if DRM is added.
- Apple documents `compositingFilter` as unsupported on iOS layers, yet React Native uses it for `mixBlendMode`. Whether it blends over the AVPlayer layer is proven only on a real iPhone. If it does not, the white letters still keep the ink ring.
