# Salalihini (සැළලිහිණි) - 3D Palace Website

Vite + React + React Three Fiber. A Kandyan-style palace where the mynah bird guides the visitor between buildings,
lamps light as you explore, and a drum opens the Secret Chamber to a personal invitation card.

## Run
```
npm install
npm run dev      # development
npm run build    # production build into dist/
```

## Edit your content
- `src/data.js` : every name, message, link and text (Sinhala + English). All text is placeholder in [brackets].
- Social links: the `social` building in `src/data.js`.
- Photos: put `1.jpg` ... `6.jpg` in `public/gallery/` (change `count` for more).
- Font: put `tharu_digital_rusiru.ttf` in `public/fonts/`.
- Colors: CSS variables at the top of `src/styles.css`.

## How it plays
Begin > click a building (the mynah flies there, the door opens, the lamp lights, the ola panel writes itself in).
Light 5 lamps to unlock the Secret Chamber > tap the drum 4 times (or "Just open") > Kasthane reveal > type your name,
edit the date/venue line and download the invitation card (PNG).
"Quick tour" auto-visits every building. Sound is off by default.

## Not included yet
Living murals, elephant silhouette, hidden feathers, swaying lantern gallery, swipe gallery. Buildings are built from basic
shapes; swap them for painted GLB models later in `src/Scene.jsx`.
