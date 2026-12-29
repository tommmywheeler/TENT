# Terranova tents in their weather

A real-time 3D viewer for a tent rebrand concept. Three tents, each pitched in a place that suits it: Cloud River Pro on an alpine ridge, Mongar below the Matterhorn, Cloud Up EXT in low green hills.

Scroll to turn the lamp up from nothing to 150 lumens, then float the cover, inner tent and groundsheet apart, with each layer labelled, while the landscape fades to white. Drag to turn the tent.

## Run it

There is no build step, but it needs a web server (opening `index.html` directly won't work):

```
python3 -m http.server 8000
```

Then open http://localhost:8000. Link straight to a tent with `#river-pro`, `#mongar` or `#cloud-up`.

The green and white tents also have a heavy rain scene: press the drop, or use `#mongar/rain` and `#cloud-up/rain`.

The download button saves the scroll as a five second film, at 60 or 30 frames a second.

Earlier versions (Tests 1 to 9) are in this repo's history, up to 28 December 2026.

## Files

- `index.html`: page, text and per-tent settings
- `app-….js`: scene, lighting, cloth, camera and the scroll stories
- `engine.js`: three.js 0.170 (MIT), trimmed to the parts used here
- `inner.js`: frame, inner tent and groundsheet
- `l/`, `m/`, `c/`: models, textures and backgrounds for Cloud River Pro, Mongar and Cloud Up EXT. `l/` also holds textures shared by all three

The Hanken Grotesk font loads from Google Fonts.

## Credits

Terrain: swisstopo. Portfolio concept, not affiliated with any tent maker.
