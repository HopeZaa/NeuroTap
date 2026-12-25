# NeuroTap

NeuroTap is a camera-controlled rhythm game for phones and computers. Play 12 original instrumental tracks across three difficulty levels, or practice each finger in the untimed Tutorial. Switch between Thai and English with the TH/EN controls.

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm ci
npm run dev
```

Open [localhost:5173](http://localhost:5173/). Choose a track or open the Tutorial, read the camera prompt, and select Enable Camera.

For phone testing, serve the site over HTTPS with a certificate the phone trusts. Browsers require a secure context for camera access. [MDN camera access documentation](https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia)

Run `npm test` to check gesture scoring. Run `npm run build` to produce the static site in `dist/`. Run `npm run preview` to check the production build locally.

### Cloudflare Pages

For a Git-connected Pages project, use `main` as the production branch, `npm run build` as the build command, and `dist` as the output directory.

## How to play

1. Keep the camera steady and face one palm toward it. Position your hand so the camera can see your wrist and all five fingertips.
2. Hold your hand in view. When the camera detects it, the game counts down from three and starts automatically. The preview draws the detected hand landmarks in real time.
3. As each note crosses the hit line, bring the corresponding fingertip very close to your thumb tip. Keep the other fingers away from your thumb. Separate the tips before the next tap.
4. For a long note, keep your fingertip near your thumb until the bar ends. For linked notes, touch both fingertips to your thumb together at the hit line.
5. If your hand leaves the frame during the notes, NeuroTap pauses. Bring your hand back to count down and resume. After the final note, the track plays through to the results.

Camera frames are processed inside the browser. The app requests video access only, closes the camera when you leave a round, and stores high scores locally by track and difficulty.

## Implementation and assets

Third-party license texts for MediaPipe and the bundled fonts are in `public/licenses/`.

- MediaPipe Hand Landmarker provides 21 landmarks. NeuroTap compares the thumb tip against the four fingertips using distances in the camera image scaled to palm size. [MediaPipe Hand Landmarker documentation](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker?tab=Web)
- `public/tracks/` contains original Sound-generated instrumentals. The rhythm charts use beat timings measured from those recordings.
- `public/art/` contains images generated with ImageGen. The lime ripple logo appears on the loading screen. Each track uses its cover as a dim background behind the note lanes. Hard tracks reach 174 BPM and use faster single taps, alternating two-finger notes, and holds, with a tighter timing window. Normal includes shorter practice holds, and Easy uses single taps.

<details>
<summary>Artwork prompts</summary>

- `hero.jpg` — Use case: stylized-concept. Create a wide landscape hero illustration for an original browser rhythm game about tapping fingers. Focus on one anatomically accurate open human hand with five digits, palm toward viewer, luminous chartreuse wireframe and pixel-dither highlights emerging from the lower middle. Bright landmark dots on fingertips, abstract falling note bars in 4 soft neon colors and a subtle violet arcade grid orbit behind. Rich near-black violet background #181527, composed as a single illustration for the right half of a responsive web hero, subject centered with generous perimeter and ambient glow. Premium modern arcade key art, tactile pixel dithering where light falls, crisp and restrained. No letters, words, numbers, watermark, UI frames or logos.
- `prism.jpg` — Use case: stylized-concept. Wide landscape album art background for an original arcade synthwave rhythm-game track. One floating faceted violet crystal with hot pink edges refracting light, over a dark indigo retro grid and magenta haze. Tactile dithered pixel highlights, premium indie arcade artwork, commanding central silhouette fits mobile thumbnails. Full bleed image, no borders, letters, numbers, typography or logos.
- `circuit.jpg` — Use case: stylized-concept. Wide landscape album art background for an original arcade electro-funk rhythm-game track. Lime green electric rings and an emerald checker-grid curve like an energetic record spinning at a tilt, a bright circuit trace wrapping around the central object. Black forest-green backdrop, premium indie arcade key art, tactile pixel-dither glow. Bold central silhouette readable in a small thumbnail. Full bleed, no letters, numbers, logos or text.
- `afterimage.jpg` — Use case: stylized-concept. Wide landscape album art background for an original high-tempo arcade techno rhythm-game track. A sequence of coral and amber light gates with bright hot edges streaks over a dark oxblood digital runway into the center, a fast visual afterimage, bold center composition readable at small size. Premium indie arcade key art with tactile pixel dithering, dark burgundy field, warm accents. Full bleed, no letters, numbers, typography, frames or logos.
- `logo.png` — Use case: logo-brand. Original symbol for NeuroTap, a neon arcade rhythm game controlled by finger taps. Design a simple bold geometric arcade app icon: a bright lime/chartreuse fingertip tap suggested by a short diagonal rounded stroke, ending at the center of two open concentric ripple rings. Use #c5fa76 with a pale lime highlight and restrained pixel-step details. The symbol should read clearly at 24 pixels and still feel designed at splash-screen size. Center one emblem on a square transparent canvas with small even margins. Clean hard edges, no words or letters, no gradients outside the emblem, no mockup, no watermark.
- `track-atlas.jpg` — Use case: stylized-concept. Create a wide 3:2 image atlas with an EXACT uniform 3 columns by 3 rows grid of nine standalone edge-to-edge indie arcade instrumental song covers. The tile cuts are exactly at one third and two thirds of both image axes. No spacing, margins, dividing lines, shared elements over boundaries, text, letters, numbers or watermarks. Each tile has its own distinctly recognizable central silhouette, in coherent detailed pixel-dithered neon arcade style, as artwork for a hand rhythm game. Row 1 from left to right: blue cyan sine wave over a deep aurora; pink luminous pixel flower on lilac; a pale crescent moon over a dreamy purple night ocean. Row 2 left to right: orange electric speed trails running down a midnight track; electric blue holographic cassette rotating in space; a violet vector arrow charging into a starfield. Row 3 left to right: hot scarlet concentric laser rings racing through black; vivid teal high-speed highway vanishing point with synthwave skyline; gold and crimson overheating processor core with sparks. Every tile has strong contrasts and fills its cell beautifully, legible as a small game card.

- `hand-start.png` — Create one compact transparent PNG cartoon instruction sticker for the NeuroTap game pre-play dialog. Style: friendly clean 2D vector-like cartoon, bold smooth outlines and simple cel shading, one friendly human hand with a warm peach palm and purple cuff, luminous lime #c5fa76 interface accents and muted purple details. Use a simple violet dashed rounded camera-frame outline, with a subtle translucent violet fill only inside the frame if helpful for contrast. Square composition designed to remain legible at 90 px. Keep generous breathing room around the edges, no text or letters, no logo, no watermark, no photo texture, no people or face. Show ONE upright open palm hand centered entirely INSIDE the camera frame, palm facing the viewer, with exactly five well-separated digits (one thumb and four fingers) and its wrist visible. Show a small lime circular play-symbol badge at a lower outer corner of the frame, clearly subordinate to the open palm. Straight-on and instructional, the hand with visible wrist is the central focus.
- `hand-pause.png` — Create one compact transparent PNG cartoon instruction sticker for the NeuroTap game pre-play dialog. Style: friendly clean 2D vector-like cartoon, bold smooth outlines and simple cel shading, one friendly human hand with a warm peach palm and purple cuff, luminous lime #c5fa76 interface accents and muted purple details. Use a simple violet dashed rounded camera-frame outline, with a subtle translucent violet fill only inside the frame if helpful for contrast. Square composition designed to remain legible at 90 px. Keep generous breathing room around the edges, no text or letters, no logo, no watermark, no photo texture, no people or face. Show the SAME type of upright open palm hand with one thumb and four fingers sliding horizontally to the RIGHT, immediately OUTSIDE the camera frame. Use a simple horizontal lime arrow pointing right from the substantially empty frame toward the hand. Make both the camera outline on the left and the entire smaller hand on the right visible inside the asset. Place a small lime two-bar pause-symbol badge inside the empty frame. Do not duplicate the hand, and keep the hand position relative to the camera unmistakable.

</details>

## License

Copyright © 2026 HopeZaa. The NeuroTap source code is licensed under the GNU General Public License, version 3 only (GPL-3.0-only). See [LICENSE](LICENSE). Bundled third-party components retain their respective license terms in [public/licenses/](public/licenses/).
