# Arctic terrain tiles

A browser tool for designing printable arctic terrain tiles for tabletop gaming: white ice sheets with soft blue-gray topographic contours, crevasses and linear cracks. Tiles share matched edges, so they can be shuffled, flipped and rotated and still line up, and they print at true size on an inkjet for gluing to cardboard.

## Features

- Realistic ice-sheet topography from domain-warped noise, stretched along a wind direction, with smooth broad landforms, index contours and optional elevation labels.
- Crevasse fields on steeper slopes running along the contours, plus straight fractures with branches and fine hairline cracks.
- Matched edges: every tile edge follows a shared, mirror-symmetric height profile, so any tile fits next to any other, upright, flipped or turned 180° (square tiles can also turn 90°).
- Randomized maps from a seed, with a set number of unique patterns reused across the grid and random flips and turns.
- Physical set mode, where each printed tile is used once and Shuffle rearranges the same cardboard, with optional mirrored backs so physical tiles can be flipped.
- A channel across the whole map, either an ice flow (U-shaped, with flow bands and crevasses) or a dry river (V-shaped, with braided stream lines), carved into the terrain so contours bend upstream where they cross it.
- True-size PDF export with trim marks, split across several sheets when a tile is bigger than the paper, plus 300 dpi PNG export.
- Save and load layouts as JSON. Settings are also remembered in the browser.

## Running it

Open `index.html` in a browser. There is nothing to install and no internet connection needed. Keep the `css` and `js` folders next to `index.html`.

## Tile sizes

Presets for 9.75 x 7.75 in and 18.75 x 11.75 in, or enter a custom size. Build each map from one size, since different sizes have different edge profiles and won't line up.

## Printing

1. Choose a paper size, resolution and printer margin in the Print section. The panel says how many sheets each tile needs.
2. Export a PDF: "each pattern once" for a reusable set, "every grid tile" for a specific map (needed for tiles the channel crosses), or the selected tile.
3. Print at Actual size (100%), not Fit to page.
4. Trim on the marks and glue to the board. For tiles split across sheets, trim each sheet at its join marks and butt the pieces together.

On letter paper, a 9.75 x 7.75 in tile fits one sheet and an 18.75 x 11.75 in tile takes four. On 11 x 17 the large tile takes two, and on 13 x 19 with a small margin it fits on one.

## Tile labels

The letter is the pattern, A, B, C and so on, shown in the strip under the map. The code after it is the placement: no code is upright, FH is flipped left to right, FV is flipped top to bottom, R180 is turned 180°, and R90 or R270 are quarter turns on square tiles. "back" means the mirrored back side in a physical set, and ~ means the channel crosses that tile.

## Keyboard shortcuts

With a tile selected: H flips it left to right, V flips it top to bottom, R rotates it, and Esc clears the selection.

## Project layout

```
index.html        page structure
LICENSE.txt       MIT license
README.md         this file
css/style.css     all styles
js/               program code, loaded in this order:
  settings.js     defaults, paper sizes, control definitions, shared state
  noise.js        seeded random numbers and simplex noise
  edges.js        shared edge height profiles
  patterns.js     terrain and crack generation
  contours.js     contour tracing (marching squares)
  transforms.js   flips and rotations, placing patterns on the grid
  channel.js      channel route, carving and floor features
  drawing.js      tile rendering, preview grid and thumbnail strip
  layout.js       shuffle and regeneration
  controls.js     side panel controls
  files.js        status line, saved settings, downloads, PNG output
  pdf.js          PDF building, sheet splitting, export buttons
  events.js       clicks and keyboard shortcuts
  main.js         startup
```

The scripts are plain (non-module) scripts that share top-level names, so the load order in `index.html` matters.

## License

MIT License, copyright (c) 2026 Jeff (ledlogic). See `LICENSE.txt`.
