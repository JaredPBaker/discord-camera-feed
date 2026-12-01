# Discord Camera Feed

A Discord-inspired web app with a live scrolling feed of fake messages and working front/rear camera controls.

## Features

- Dark theme matching Discord's colors
- Channel list (general, camera, random)
- Live fake message feed that adds new messages every few seconds
- Dedicated camera channel with video preview
- Buttons to switch between front-facing and rear-facing cameras
- Stop button to end the stream

## Usage

1. Open `index.html` in a modern browser (Chrome, Firefox, Safari, Edge).
2. Allow camera permissions when prompted.
3. Click the **# camera** channel to see the video preview and controls.
4. Use the Front / Rear / Stop buttons.

**Note:** Camera access requires a secure context (HTTPS or localhost). Rear camera (`environment`) works best on mobile devices.

## Hosting

This is a static site. You can host it on GitHub Pages, Netlify, Vercel, or any static host.

To enable GitHub Pages: go to Settings → Pages → select the main branch.

## Local

Just open the HTML file, or serve it:

```bash
npx serve .
```

## Tech

Plain HTML, CSS, and vanilla JavaScript. No build step. Uses `getUserMedia` for cameras.
