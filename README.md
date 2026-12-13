# Arctic terrain tiles

A browser tool for designing printable arctic terrain tiles for tabletop gaming: white ice sheets with soft blue-gray topographic contours, crevasses and linear crevices. The map is one continuous terrain cut into numbered tiles, shaped by corner elevations and elevation pins, and the tiles print on an inkjet at typical game size, 1 in = 5 ft / 1.5 m, for gluing to cardboard.

## Features

- Realistic ice-sheet topography from domain-warped noise, stretched along a wind direction, with smooth broad landforms, index contours and optional elevation labels.
- Crevasse fields on steeper slopes running along the contours, plus straight fractures with branches and fine hairline crevices.
- Crevices and fissures that taper to a point at both ends and swell and narrow along their length.
- Colour presets (Arctic day, night maps in red or pink on black, blueprint, Packers gold on green, Vikings gold and white on purple, mono print) and an RGB picker for every colour, including the paper.
- Optional gameplay crevasses: true-width chasms, sized in real metres, wide enough to matter for a miniature.
- Map presets (Arctic chasm 2026, gentle snowfield, wind-drift country, glacier valley, crevasse field, dry meltwater gully, highland plateau, flatland, pressure ridges) that set terrain, crevices and channel together, and a two-click Reset all.
- One continuous terrain cut into tiles, each with one place on the map (R1 C1, R1 C2 and so on).
- Corner elevations above mean level (AML) for any corner of the map, which raise, lower or tilt the whole map.
- Elevation pins: click to pin an exact elevation anywhere, and the contours bend smoothly to pass through it.
- Adjustment lines drawn on the map that raise ridges and mountain tops, flatten highlands, cut valleys or roughen ground, using the local RMS of the terrain and an inverse-distance falloff.
- A slope statistics box showing what share of the map, and of the selected tile, falls in each standard slope class.
- A map scale setting, so relief, contour interval, channel depth and elevation labels are in real metres, with a live readout of ground covered and slope angles.
- Randomized maps from a seed.
- A channel across the whole map, either an ice flow (U-shaped, with flow bands and crevasses) or a dry river (V-shaped, with braided stream lines), carved into the terrain so contours bend upstream where they cross it, with ends you can drag along the map border.
- True-size PDF export with trim marks, split across several sheets when a tile is bigger than the paper, plus 300 dpi PNG export.
- Save and load terrain as JSON. Settings are also remembered in the browser.

## Running it

Open `index.html` in a browser. There is nothing to install and no internet connection needed. Keep the `css` and `js` folders next to `index.html`.

## Map presets and reset

The Map section at the top of the side panel holds New map, the Seed box, Reset all and the Preset menu. Clicking in the Seed box shows a short hint under it: type a number, then press Enter for that map. A preset sets the terrain, crevices and channel together for one kind of ground, at the 1.5 m per inch Traveller scale. Colours, tile size, grid, corner elevations, pins and adjustment lines are left as they are. Changing any of those settings afterwards switches the preset name to Custom.

| Preset | Ground |
|---|---|
| Arctic chasm 2026 | Gentle snow falling toward the bottom right, cut by a deep (1.4 m), steep-walled ice channel with labelled contours (the default). |
| Gentle snowfield | Broad, easy snow with a plain ice-flow channel and no crevices. |
| Wind-drift country | Long parallel drifts and hollows shaped by steady wind. |
| Glacier valley | A wide U-shaped ice valley with crevasses and one gameplay crevasse per tile. |
| Crevasse field | Moderate slopes cut by many crevasses, three of them wide enough to fall into on each tile. |
| Dry meltwater gully | Gentle ground with a V-shaped dry streambed winding across the map. |
| Highland plateau | Very broad, smooth rises with little detail and few crevices. |
| Flatland | Nearly level snow plain with broad, barely-there rises, a few fine crevices and no channel (mean slope about 2°, nothing much steeper than 8°). |
| Pressure ridges | Rugged, broken ice with steep ridges, many crevices and a gameplay crevasse per tile. |

Reset all, in the Map section, puts every setting back to its default, removes all adjustment lines and pins and rebuilds the default map. It asks for a second click within a few seconds before it acts.

## Side panel

Open all and Close all, under the title, open or close every section at once. Each section starts with a one-line description in small italics. From top to bottom: Map (New map, Reset all, Seed, Save and Load terrain, Hover info, Map name and Preset), Theme, Tiles, Grid, Elevations, Pins, Topography Engine, Channel, Elevation Normalization/Denormalization (adjustment lines), Crevices, Statistics, then Print and export at the bottom (print settings, export buttons, and the layered print estimate under its own heading). Longer how-to notes (tile labels, tile selection, corner elevations, pins, the channel, lines, crevasse angles, slope classes and printing at true size) sit in small collapsible info panels with an ⓘ icon, right after the section's description.

## Map name

Type a name in Map name, in the Map section. It shows in bold at the right of the bar above the map, and in very small text in the bottom-right corner of every tile together with the tile's name, for example "Kethara Reach · R2 C3" (just the tile name when the map has no name). This small text is part of the tile, so it prints (0.06 in tall, in the index contour colour) and helps sort printed tiles. The name is saved with the terrain.

## Tile edges

"Show tile edges and names in green" in Tiles (on by default) outlines every tile on the map in a very soft green (the selected tile in a stronger green) and turns the tile names green, so the seams where you'll cut and join the boards are easy to see. It shows on screen only; printed tiles are unchanged.

## Square grid

Turn on "Square grid (shows and prints)" in the Grid section for thin grid lines, 1 inch per square by default (1.5 m at the default scale; the size on the ground is shown beside the slider, from 0.5 to 3 in). The grid is drawn into each tile, so it shows in the preview and prints. It uses the index-contour colour at partial strength, so it suits every colour preset.

The grid is continuous: lines fall at whole squares from the map's top-left corner, so squares run unbroken across tile seams. A 9.75 x 7.75 in tile isn't a whole number of 1 in squares, so each tile's grid depends on where it sits; print with PDF: every tile. If the tile is a whole number of squares (for example 8 x 6 in with 1 in squares), the grid is the same on every tile.

## Position readout

As you move the pointer over the map, a small box beside it shows the name of the tile you're over, then x and y in metres, measured from the map's top-left corner with y running down the page, and z, the ground elevation in metres above mean level (AML) at that spot (including the channel, adjustment lines, corner elevations and pins, so it agrees with the contours). Beside x and y, in brackets, is the same position in inches on the printed map. When the pointer is within a few pixels of a contour line, that line and every other line at the same elevation across the whole map light up in orange, and the box adds the contour's elevation. It is on screen only, and the Hover info checkbox at the top of the Map section turns it on or off.

## Scale bar

Like a topo map, the bottom-left corner of the map shows a scale bar of alternating black and white segments labelled in metres, with the scale ratio, contour interval and units underneath, for example "Scale 1:59 (1 in = 1.5 m) · Contour interval: major 0.5 m, minor 0.1 m · Elevations in metres above mean level (AML)". Major is the index contour spacing (the interval times "Index contour every") and minor the contour interval; with index contours off it shows the single interval. The ratio is the map scale converted to a fraction (1.5 m per inch is 1:59) and describes the printed tiles. The bar resizes with the zoom so it always measures the map as shown, choosing a round length (1, 2 or 5 times a power of ten). It is on screen only; the small ID line in each PDF page's margin carries the same scale and contour interval.

## Zooming the map

The controls in the top-right corner of the map zoom in (magnifier with +), zoom out (magnifier with −) and fit the whole map back in the window, with the zoom level shown beside them. Steps are 100%, 150%, 200%, 300% and 400%, capped lower for very large maps so the preview stays a sensible size. Zooming keeps the view centred on what you were looking at. To move around, scroll, or grab the map and slide it: press and drag anywhere on it (the pointer shows an open hand when it can move and a closed hand while dragging). A plain click still selects a tile, and dragging a selected line's points still moves the points. While drawing a line, left clicks add points, so pan with the middle mouse button instead. Selecting tiles, drawing lines and dragging their points all work at any zoom. Zoom only affects the screen, never the printed size.

## Updating indicator

When a change makes the map recalculate (new terrain, a preset, the channel or an adjustment line), a small "Updating map…" card with a spinner appears over the top of the map and disappears as soon as the redraw finishes. It only shows when the work takes longer than about an eighth of a second, so quick changes don't flash it.

## Resetting sliders

Every slider has a reset button (a counter-clockwise arrow) beside its label. It turns blue when the slider has been changed; click it to return to the default, and hover it to see that value. On adjustment lines, reset returns a slider to the new-line default (the Mountain ridge setting).

## Game scale: metres or feet

The Game scale menu in Tiles switches between Traveller (1 in = 1.5 m) and Pathfinder (1 in = 5 ft). Choosing one sets the map scale and the unit for every length the tool shows: relief, contour interval, channel and topography sliders, edge heights, crevasse width, the scale bar, hover x, y and z, elevation labels, line readouts, the layered-print estimate and the PDF margin label. In feet mode the sliders step in clean feet (contour interval in 0.1 ft, relief and depths in 0.5 ft) and values snap to those steps when you switch. Slopes stay in degrees and printed sizes (tile size, grid squares, line widths) stay in inches. Terrain is stored in metres internally, so a saved terrain file loads correctly in either mode. The Map scale box below the menu still accepts a custom value in the current unit.

## Map scale

Set the map scale in metres per inch (1.5 by default, the Traveller game scale). Relief, contour interval, channel depth and gameplay crevasse width are in real metres. The Channel and Topography Engine sliders (floor width, wall width, meander length, feature size, edge match band) are also shown in metres on the ground, and sample density as samples per metre; they follow the map scale. Tile size and grid square stay in printed inches, with their size on the ground beside them. Below the scale, a readout gives the ground each tile covers and the slope angles of the current terrain, so you can check the ground is walkable.

At 1.5 m per inch, a 9.75 x 7.75 in tile covers about 14.6 x 11.6 m and an 18.75 x 11.75 in tile about 28 x 18 m. Suggested settings at that scale:

| Setting | Suggested | Notes |
|---|---|---|
| Relief | 0.8 to 1.5 m | About 1 m keeps most slopes under 17°. 2 to 3 m gives steep drift and pressure-ridge country (most slopes 30 to 45°). |
| Contour interval | 0.1 m | Keeps about ten lines per metre of relief. Use 0.25 m with higher relief. |
| Index contour | every 5 lines | Every half metre at a 0.1 m interval. |
| Channel depth | 0.4 to 1.5 m | A meltwater cut or dry streambed. 2 to 4 m for a real ice trench. |
| Channel floor width | 1 to 3 in | 1.5 to 4.5 m on the ground. |
| Feature size | 4 to 10 in | 6 to 15 m drifts and hummocks. |
| Gameplay crevasse width | 0.5 to 2 m | 1/3 to 1 1/3 in on the tile. |

The look of the terrain depends on the ratio of relief to contour interval, so a coarser scale (more metres per inch) gives gentler slopes for the same settings.

If a map has so much height change that a tile would need more than about 150 contour lines (for example when corner elevations are far apart), that tile draws every few lines instead, keeping index lines, and the status line says how far apart the lines are; this keeps the page responsive. When map edge heights tilt a fixed map by more than about 3°, the slope statistics say so, since a tilt can make even the Flatland preset read as steep.

Terrain files saved before the map scale existed are converted on load (heights divided by 15) so they keep the same look. That can leave steep relief at game scale; lower it if the slope readout is too high.

## Statistics

The Statistics section shows the mean, median, 90th percentile and steepest slope of the whole map, and the share of the map in each slope class. Select a tile to add a column for that tile, headed with the tile's name as shown on the map. The figures use the terrain as placed, including the channel, adjustment lines, corner elevations and pins, at the current map scale.

The classes are the Speight natural-log slope classes from the Australian Soil and Land Survey Field Handbook. The terrain descriptions beside them are informal, for game use.

| Class | Slope | Terrain |
|---|---|---|
| Level | 0 to 0.57° | flats, frozen lakes, valley floors |
| Very gentle | 0.57 to 1.72° | gradual valley floors, broad plains |
| Gentle | 1.72 to 5.71° | gentle rises, easy going |
| Moderate | 5.71 to 17.7° | rolling to rugged hills |
| Steep | 17.7 to 29.25° | hill and drift faces, hard climbing |
| Very steep | 29.25 to 45° | mountainside; on snow, most avalanches start at 30 to 45° |
| Precipitous | 45 to 71.6° | crags and ice walls |
| Cliffed | over 71.6° | cliffs |

## Elevations above mean level

Every elevation in the tool, from contour labels and the position readout to corner elevations, pins, channel ends and line ends, is a height above mean level (AML), in metres or feet as set by Game scale.

## One continuous map

The whole map is generated as one continuous terrain and cut into tiles, so every tile has exactly one place and orientation, named by row and column (R1 C2). New map, or a new seed, makes a fresh one. Print every tile and lay them out in order.

## Elevations (map corners)

The Elevations section has an elevation box for each corner of the map: top left, top right, bottom left and bottom right, in metres (or feet) AML. By default they are 308, 300, 304.9 and 298 m AML, so the map falls toward the bottom right; Reset all puts these back. Leave a box blank to leave that corner free. One set corner raises or lowers the whole map so that corner lands on its elevation; two or more set corners also tilt the map between them, and each set corner lands exactly on its value. Set corners are labelled on the map in italics, like (250 m AML), on screen only. After you touch a corner box, + (or =) raises it by 1 m, − lowers it by 1 m (hold Ctrl for 0.1 m steps; 1 ft and 0.1 ft in feet) and 0 clears it; an unset corner starts from the ground's current elevation there. If the corners tilt the map by more than a few degrees, the Statistics section says so.

## Pins

Pins, in the Pins section, set an exact elevation at any point. Click Add pins, then click the map to drop pins (click Done adding pins or press Esc to stop). A new pin starts at the ground's elevation there, so type the elevation you want in its box in the side panel. The terrain then passes exactly through every pin and every set corner, bending smoothly within each pin's reach (12 m by default, 3 to 60 m, or 40 ft from 10 to 200 ft) and leaving the rest of the map alone. A pin above the ground around it makes a rounded hill; one below makes a hollow. Each pin's panel says how far it raises or lowers the ground compared with the map without pins.

Pins are dark blue dots labelled with their elevation. Drag a pin to move it, click it to select it (the selected pin shows its reach as a dashed circle), and press Delete to remove the selected pin. Show pins hides them from view without removing their effect. Pins show on screen only and never print. Adjustment lines and the channel are applied on top of pins, so a channel cut through a pin lowers the ground there.

## Adjustment lines

Adjustment lines shape the terrain along a path you draw. They run across tiles like the channel; tiles a line touches are marked | and become specific to that map.

The line controls sit at the top of the Elevation Normalization/Denormalization section in the side panel. To draw one, click Draw line, click points on the map, then double-click or press Enter to finish (Esc cancels). The line is a smooth curve through the points. Select a line in the panel to drag its points on the map (the pointer becomes a crosshair over the selected line and its points); Delete removes it. Each line also gets a link in the bar above the map (Line 1, Line 2 and so on): click it to jump to that line's settings in the side panel and select it. Show lines hides or shows them on the map, and Lines active turns their effect on the terrain on or off without deleting them (inactive lines are drawn as grey dashes). Lines are drawn on screen only and never appear in PDFs or PNGs, although their effect on the terrain does.

On the map, each line has a purple glow showing how strongly it acts: dark purple where the height change is large, shading to light purple where it is small, and never fading below 30% opacity. The glow is as wide as the line's reach. The line itself is dark purple with a white border. Each end of an active line is labelled in small text with the elevation the line sets there (its smoothed height plus the height change at that end); like the lines, these labels are never printed. A line set to push ground away (pull low above pull high) is drawn dotted.

How a line works:

1. Along the line, the terrain is sampled and smoothed to give the line height.
2. Across the line, out to 1.5 widths, the root mean square (RMS) of the terrain's difference from the line height is measured. Height changes are set in multiples of this RMS, so they scale with how rough the ground already is.
3. Each point near the line is weighted by inverse distance: w = 1 / (1 + (d / width)^power). Higher power gives a sharper edge; lower power a longer, softer reach.
4. Each point then becomes: new height = old height + w × (height change − pull × (old height − line height)).

Settings for each line:

| Setting | What it does |
|---|---|
| Width | Distance (in) where the weight falls to one half. |
| Falloff power | How sharply the effect fades with distance. |
| Height change at start, at end | Raise (positive) or lower (negative) the ground, in multiples of RMS, ramping from the start of the line to the end. |
| Pull low, Pull high | Along the line, the pull strength varies smoothly at random between these. Pull draws ground toward the line height, levelling it. If low is above high, the pull reverses and pushes ground away from the line height, exaggerating its ups and downs. |

Presets: Mountain ridge (raise, little pull), Highland (raise, strong pull, a flat-topped plateau), Valley (lower), Rising ramp (low at the start, high at the end), Level ground (strong pull, no height change), and Rugged (low above high, pushes away).

Lines are applied before the channel, so a channel cuts through a ridge rather than being filled by it.

## Saved model

Save terrain and Load terrain are in the Map section, under New map and Seed. Save terrain writes, and the browser remembers, one JSON model (in a file named like `arctic-terrain-20261212.json`); Load terrain reads it back:

```
{
  "version": 1,
  "S": { ...all settings... },
  "L": {
    "cells":   [ { "p": 0, "m": [1,0,0,1] }, ... ],
    "chanEnds": [[0,6.07],[39,16.5]],
    "pinSeq": 1,
    "pins": [ { "id": 1, "x": 15.6, "y": 11.6, "z": 112, "reach": 12 } ],
    "regen":   [ ... ],
    "shuffle": 3,
    "chanSeed": 0,
    "lineSeq": 1,
    "lines": [
      { "id": 1, "name": "Line 1", "pts": [[3.1,17.6],[13.6,6.9]],
        "width": 1.2, "power": 2, "start": 3, "end": 3, "low": 0, "high": 0.2 }
    ]
  }
}
```

Cells list the tiles in reading order. Line points, pin positions and channel ends are in map inches from the top left of the map; pin elevations (z, AML) and reach are in metres. chanEnds is left out until you drag a channel end. Corner elevations are settings (elevTL, elevTR, elevBL, elevBR in S, in metres AML, null when free). Older saved files that used edge elevations load with them turned into corner elevations (each corner takes the average of its two set edges).

## Tile sizes

Presets for 9.75 x 7.75 in and 18.75 x 11.75 in, or enter a custom size.

## Layered print (foamboard or cardboard)

For a three-dimensional stack, each board is one slice of the terrain, cut along a major (index) contour line. The Layered print part of the Print and export section estimates the job for the current map:

- Height per board: the elevation between major contours, which is the contour interval times "Index contour every" (0.1 m x 5 = 0.5 m by default).
- Vertical scale: how tall the stack is compared with the true height at the map scale, written 1:N where N is the height per board divided by board thickness at map scale. A 3/16 in foamboard is 0.28 m at 1.5 m per inch, so 0.5 m per board gives about 1:1.8 (flatter than true); a 1/8 in cardboard is 0.19 m, about 1:2.7.
- Boards per tile: a small table laid out like the map gives each tile's board count (R1 C1: 4, R1 C2: 3 and so on). Download layer plan (.txt) saves the full instructions: the same summary, then for every tile how many full sheets go at the bottom and which contour (elevation AML) each cut board follows, from the bottom up, listing every board and marking each tile's FIRST (bottom) and LAST (top) layer. Each table cell also shows the tile's top cut contour, or flat when the tile needs only full sheets.
- Set vertical scale: check it and choose 1:1 (true height, the left end) up to 1:20 (the right end). The height per board is board thickness at map scale times N, rounded to the nearest whole number of major contours, so every cut falls on a printed major contour (x.0 or x.5 m with the default 0.1 m interval). For 1/8 in cardboard at 1:10 that is 1.875 m, rounded to 2.0 m, an actual vertical scale of about 1:10.7. Moving right makes the stack flatter, with fewer layers and boards.
- Boards: tiles across x tiles down x layers per tile. Every tile's stack starts at the map's lowest major line, so stacks of neighbouring tiles stay level at the seams; a tile needs boards up to the highest major line with ground above it on that tile. Boards at or below a tile's own lowest ground are full, uncut sheets.
- Tallest stack, in inches and millimetres, and the number of printed pages (more than one per board when a tile is split across paper sheets).

The panel gives the counts for the current map; a larger N means fewer layers and boards.

## Printing

1. Choose a paper size, resolution and printer margin in the Print and export section. The panel says how many sheets each tile needs.
2. Export a PDF: "every tile" for the whole map, or the selected tile.
   While it's built, a progress bar over the map shows which tile and sheet it's on and the percentage done; the export buttons are disabled until it finishes.
3. Print at Actual size (100%), not Fit to page.
4. Trim on the marks and glue to the board. For tiles split across sheets, trim each sheet at its join marks and butt the pieces together.

On letter paper, a 9.75 x 7.75 in tile fits one sheet and an 18.75 x 11.75 in tile takes four. On 11 x 17 the large tile takes two, and on 13 x 19 with a small margin it fits on one.

## Contour labels

Check "Elevation labels on contours", in the Elevations section, to label every index (major) contour with its elevation above mean level, twice along each line, like a USGS map; the labels print too. Elevations always show one decimal (300.0, 301.5), or two when the value needs them (300.25). Each label reads from low to high: the top of the text faces uphill, so on some slopes a label is upside down when the map is held one way, which is how topographic maps do it.

## Theme

The Theme section starts with a colour preset, then a picker for each colour with its hex code and RGB values: paper (the background), contour, index contour, crevice, crevice halo and slope shadow. Changing any colour switches the preset to Custom.

| Preset | Look |
|---|---|
| Arctic day | white paper, soft blue-gray contours, black crevices (the default) |
| Night, red on black | near-black paper, dim red contours, bright red crevices |
| Night, pink on black | near-black paper, plum contours, pink crevices |
| Blueprint | deep blue paper, light blue contours, white crevices |
| Packers, gold on green | dark green paper, gold contours, bright gold crevices |
| Vikings, gold and white on purple | purple paper, pale lavender contours, gold index contours, white crevices |
| Mono print | white paper, gray contours, black crevices |

The slope shading, snow grain, elevation label halos and gameplay crevasse walls all follow the chosen colours. Dark paper uses a lot of ink on an inkjet, so a test print is worth it before a full set.

## Gameplay crevasses

In the Crevices section, set gameplay crevasses per tile (0 to 4) and their width in metres (0.6 m by default). Each one is a long, pointed chasm with a pale lip, blue ice walls and a dark slot, pinching and swelling along its length. They sit on steeper ground, keep clear of each other, and ordinary crevices that would cross one are left out. By default they run along the contours like real crevasses. Check "Set crevasse orientation" to have each one run at a random angle between Min angle and Max angle instead (0° is left to right, 90° top to bottom); unchecked, the angles are ignored. After you touch an angle slider, + and − change it by 10° (hold Ctrl for 1°) and 0 resets it to its default (30° for min, 60° for max). They stay inside the tile. The angle note sits in the collapsible "About crevasse angles" info panel.

## Tile labels

The same guide is on the page, in the "Reading the tile labels" info panel in the Tiles section.

Each tile is named by row and column, R2 C3 being the second row and third column from the top left. ~ means the channel crosses that tile, and | means an adjustment line reaches it.

## Keyboard shortcuts

Click a tile to select it, for its column in the Statistics table or to export just that tile; the status line above the map names the selected tile, and clicking it again or pressing Esc clears it. The same guide is in the "Selecting a tile" info panel in Tiles. While drawing a line, Enter finishes it and Esc cancels; with a line selected, Delete removes it. While adding pins, Esc stops; with a pin selected, Delete removes it. After touching a corner elevation or crevasse angle, + − and 0 nudge or clear it.

## Formulas

Distances are in inches on the tile, heights in metres, and `scale` is the map scale in metres per inch.

### Terrain

Each tile is a grid of heights sampled `res` times per inch. The raw surface is domain-warped fractal noise: simplex noise summed over `octaves` layers (each layer at 2.03 times the frequency and 0.42 times the strength of the one before), with the coordinates first stretched along a random wind direction by `stretch` and then displaced by a second, coarser noise scaled by `warp`. A small ridged term and a few broad Gaussian bumps are added, the grid is box-blurred `smoothing` times, and the result is scaled so the map spans about `relief` metres. Each tile samples one continuous field over a padded area, so neighbouring tiles blur identically at shared edges.



### Corner elevations and pins

Let `n(x, y)` be the natural terrain (blurred as a tile is). Each set corner and each pin is a control point with target `z_i` and residual `r_i = z_i − n(p_i)`. The base surface added to the terrain is `b(x, y) = c0 + Σ_c β_c · B_c(x, y) + Σ_j w_j · φ(|p − p_j| / R_j)`, where `c0` is the mean residual of the set corners (0 with none set), `B_c` is the bilinear weight of corner c (for top left `(1 − u)(1 − v)`, with `u`, `v` running 0 to 1 across and down the map), `R_j` is pin j's reach in map inches, and `φ(q) = (1 − q)^4 (4q + 1)` for q < 1 and 0 beyond (a Wendland C2 bump: smooth, flat-topped, exactly zero past the reach). The `β` and `w` come from one linear system, one row per control point, so that `n + b` equals `z_i` at every control point; it is solved by Gaussian elimination with partial pivoting. Unset corners get no term. A pin within 0.05 in of a set corner or an earlier pin is ignored.

### Adjustment lines

- The line is a Catmull-Rom curve through its points, sampled every 0.1 in.
- Line height `T(s)` is the terrain along the line, smoothed with a Gaussian whose σ equals the line's width (at most 6 in).
- RMS is `√(mean((h − T)²))`, sampled across the line from −1.5 to +1.5 widths in steps of a quarter width, at every third point along it. It has a floor of 2% of the relief, so a line on flat ground still has an effect.
- Height change `H(s) = (start + (end − start) · s / L) · RMS`, ramping along the line's length `L`.
- Pull `k(s)` uses smooth noise `f(s)` between 0 and 1, with a wavelength of 2.5 widths (at least 1.5 in). If low ≤ high, `k = low + (high − low)·f`. If low > high, `k = −(high + (low − high)·f)`, a push instead of a pull.
- Weight `w(d) = 1 / (1 + (d / width)^power) × fade(d)`. Reach is `R = min(width · 49^(1/power), 12 in)`, where the weight has fallen to about 0.02, and `fade(d) = 1 − smoothstep((d − 0.8R) / 0.2R)` takes it smoothly to zero at `R`.
- New height `h' = h + w · (H − k · (h − T))`. At full weight and pull 1, the ground lands exactly on `T + H`; a negative pull multiplies the ground's difference from the line height by more than 1.
- Lines apply in order, then the channel is carved.

### Channel

The channel runs between two points on the map border. By default they come from the seed and the Route setting (left to right, top to bottom or any two edges). Drag either square handle on the map (+ marks the high end, − the low end) and it slides along the border (snapping to the nearest edge, kept 3% from the corners), and the route is rebuilt between the two ends, with the meander keeping its character. The channel always runs downhill, and each end is labelled with the channel floor elevation there, for example 299.4 m (screen only). Dragging an end switches Route to Custom, with a short hint under the menu; choosing another route, or New channel route, goes back to random ends (the meander keeps the same character either way). Show channel ends hides the handles.

The floor height `F(s)` is the running minimum of the terrain along the path (from the higher end), smoothed, minus the depth, minus a small grade of `0.004 × relief` per inch, and never rising downstream. Within the floor half-width `hw` the bed dips slightly toward the middle: `F − depth · c · (1 − (d / hw)²)`, with `c` = 0.06 for ice flow and 0.15 for a dry river. Beyond it the wall rises as `F + depth · ((d − hw) / wall)^p`, with `p` = 2 (U-shaped) or 1.25 (V-shaped). The terrain becomes the smooth minimum of itself and this valley shape, blended over `0.35 × depth`, so the channel cuts down and leaves the ground above it alone.

### Slopes and shading

The slope at a grid point is `θ = atan(|∇h| / scale)`, where `∇h` comes from central differences on the grid (metres per inch). The slope statistics use every second grid point. Slope shading uses the surface normal `(−∂h/∂x · z, −∂h/∂y · z, 1)` with `z = 0.8 / scale`, lit from the upper left about 45° up. Faces turned away from the light are darkened toward the shadow colour by `2.2 × shade × max(0, Lz − n·L)`.

### Contours

For each multiple of the contour interval, marching squares finds where that height crosses the grid. Saddle cells are resolved by the average of their four corners. The crossings are joined into lines and loops and drawn as quadratic curves through the midpoints between crossings, which smooths out the grid.

### Crevice width

Each ordinary crevice runs either along the contours or straight across them (up and down the slope), starting within about 10° of that direction and then gently following it. Branches split off at roughly right angles, so they belong to the other family. Real ice cracks this way: some crevices run across the direction of flow and some along it. Crevasse fields on slopes run along the contours.

Half-width along a crevice of length `L` is `w/2 · (0.04 + 0.96 · sin(π s / L)^0.75) · (0.35 + 1.3 · v(s))`, with `v(s) = 0.5 + 0.5 · (0.6 · sin(2π s / λ1 + φ1) + 0.4 · sin(2π s / λ2 + φ2))`. The first factor pinches both ends to a point; the second swells and narrows the crevice along its length, reaching at most 1.65 times the base width. `λ1` (0.3 to 0.7 in), `λ2` (0.9 to 1.8 in) and the phases come from the crevice's length and point count, which don't change when a tile is flipped or turned.

The base width is set on a log scale from the length: `w = cap · 10^(−1.5 · √r)`, with `r` random between 0 and 1 and `cap = 0.05 · L / 1.65`. So the widest point of any crevice is never more than 5% of its length, and most are much thinner (a typical one is about 0.4% of its length). The Width slider scales crevices up or down but never past that 5% cap. Gameplay crevasses have their own width setting in metres.

## Project layout

```
index.html        page structure
LICENSE           MIT license
README.md         this file
css/style.css     all styles
js/               program code, loaded in this order:
  settings.js     defaults, paper sizes, control definitions, shared state
  noise.js        seeded random numbers and simplex noise
  edges.js        base elevation for each seed
  patterns.js     terrain, corner elevations, pin surface and crevices
  contours.js     contour tracing (marching squares)
  transforms.js   placing tiles on the grid and tracing their contours
  channel.js      channel route, carving, floor features and draggable ends
  lines.js        adjustment lines: model, terrain effect, panel list, drawing on the map
  pins.js         elevation pins: model, panel list, drawing and dragging on the map
  drawing.js      tile rendering, map preview, corner labels
  stats.js        slope statistics box
  layout.js       tile layout and regeneration
  controls.js     side panel controls
  files.js        status line, saved settings, downloads, PNG output
  pdf.js          PDF building, sheet splitting, export buttons
  events.js       clicks and keyboard shortcuts
  main.js         startup
```

The scripts are plain (non-module) scripts that share top-level names, so the load order in `index.html` matters.

## Versions

The current version is shown at the foot of the side panel, written into every saved terrain file (`appVersion`) and printed in each PDF page's margin label. Each change bumps the version and adds an entry here.

### 1.0.5 (2026-12-13)

- Layered print cuts always fall on printed major contours: with Set vertical scale, the height per board is rounded to a whole number of major contours (cardboard at 1:10 gives 2.0 m per board).

### 1.0.4 (2026-12-13)

- Layer plan lists every board and marks each tile's first (bottom) and last (top) layer; the boards-per-tile table shows each tile's top cut contour.

### 1.0.3 (2026-12-13)

- Layered print defaults to 1/8 in cardboard at a 1:10 vertical scale.

### 1.0.2 (2026-12-13)

- Layered print: a boards-per-tile table laid out like the map, and Download layer plan (.txt) with each tile's full sheets and the contour each cut board follows.

### 1.0.1 (2026-12-13)

- New default map, Arctic chasm 2026: map name Arctic chasm 2026, corner elevations 308, 300, 304.9 and 298 m AML, contour labels on, a 2 m ice channel floor 1.4 m deep with 1 m walls and no floor tint, and layered print at a 1:2 vertical scale (1:10 on 1/8 in cardboard from 1.0.3). It is also the first map preset.

### 1.0.0 (2026-12-13)

- First 1.0 release.
- Hovering near a contour highlights that line, and every line at the same elevation across the map, in orange; the hover box shows its elevation.

### 0.9.12 (2026-12-13)

- Elevation labels moved from Theme to the Elevations section, as "Elevation labels on contours".

### 0.9.11 (2026-12-13)

- Elevations always show one decimal (300.0, 301.5; two decimals only when needed, such as 300.25), on contour labels, pins, corners and channel ends.
- Contour labels read from low to high: the top of the text faces uphill, as on USGS maps, even where that turns a label upside down.

### 0.9.10 (2026-12-12)

- Crevices and channel lines are off by default: Crevice density, Flow bands and Channel crevasses all start at 0, and the Gentle snowfield preset has no crevices. Turn them up in Crevices and Channel; other map presets still add their own crevices.

### 0.9.9 (2026-12-12)

- New colour preset: Vikings, gold and white on purple.

### 0.9.8 (2026-12-12)

- New colour preset: Packers, gold on green.

### 0.9.7 (2026-12-12)

- Layered print: Set vertical exaggeration became Set vertical scale, a slider from 1:1 to 1:20; moving right gives fewer layers. Saved maps convert.

### 0.9.6 (2026-12-12)

- Channel crevasses slider is back in the Channel section (0 to 3x; 0 removes the short crevasses across the channel floor).

### 0.9.5 (2026-12-12)

- The tile label guide moved from the Tile labels button beside the map to a "Reading the tile labels" info panel in the Tiles section.
- The Hover info checkbox moved from beside the scale bar to the top of the Map section.

### 0.9.4 (2026-12-12)

- License file is now `LICENSE` (MIT, copyright 2026 Jeff Conrad), replacing `LICENSE.txt`; copyright lines in the page and source files match it.

### 0.9.3 (2026-12-12)

- The bar above the map keeps a fixed height, so selecting a tile (and its status message) no longer pushes the map down.

### 0.9.2 (2026-12-12)

- Tile edges are a very soft green by default; the selected tile's border is a stronger green.

### 0.9.1 (2026-12-12)

- The selected tile keeps the same thin border as the other tile edges, in a brighter green, instead of a thicker blue outline.
- The Info checkbox beside the scale bar is now labelled Hover info.

### 0.9 (2026-12-12)

- Layered print: Set vertical exaggeration (0.5x to 5x) chooses the height per board instead of one board per major contour.
- Fixed the layered print vertical exaggeration, which was shown upside down: one major contour per board is about 0.56x on foamboard (flatter than true, 1:1.8), not 1.8x.
- Map name, shown above the map at the right and in very small text on every tile with the tile's name (prints too).
- The tile-selection hint moved from the bar under the map to a "Selecting a tile" info panel in Tiles; the status line names the selected tile.
- Colors and style renamed Theme; Tiles and grid split into Tiles and Grid; Map corner elevations renamed Elevations; Elevation pins renamed Pins; Topography renamed Topography Engine; Adjustment lines renamed Elevation Normalization/Denormalization.
- Channel end labels show just the floor elevation, without In and Out.
- Dragging a channel end sets Route to Custom, with a helper hint under the menu.
- The slope class note in Statistics and the actual-size printing note in Print and export moved into info panels.
- Option to show tile edges and tile names in green on the map (on by default, screen only).
- Zoom controls moved to the top-right corner of the map.
- Default corner elevations around 300 m AML: top left 300.5, top right 299.5, bottom left 300, bottom right 299 m.
- Each section's info panel now sits right after its italic description.
- Channel end handles show + at the high end and − at the low end.
- Print, Layered print and Export and print merged into one Print and export section, with Layered print as a heading inside it.
- Save terrain and Load terrain moved to the Map section.
- Topography now comes before Channel in the side panel.
- Removed an out-of-date note about printing channel tiles; the layered print span is labelled AML.
- One continuous map only: removed swappable tiles (Fixed map switch, Unique patterns, Shuffle layout, Edge match band, PDF: each pattern once). Tiles are named by row and column.
- Map corner elevations replace map edge heights: set the elevation of any corner; files from earlier versions convert their edge elevations to corners.
- Elevation pins: click to pin an exact elevation anywhere, with a reach; the terrain passes through every pin. Drag, select and delete on the map.
- Every elevation is labelled above mean level (AML).
- Scale bar legend shows the contour interval as major and minor.
- Draggable channel ends along the map border, labelled with their floor elevations. Removed the channel's Crevasse density slider.
- Slope statistics renamed Statistics; Reset all moved from the bar above the map into the Map section; the Seed box shows a helper hint while it has focus.
- A one-line italic description under every side panel section; the how-to notes for corners, pins, channel, lines and crevasse angles moved into collapsible info panels. Removed the obsolete "How the edges match" panel.
- Removed Gap between tiles, Physical set (with mirrored backs) and the tile-origin and tile-center grid alignments; the grid is always continuous.
- Game scale toggle: Traveller (1 in = 1.5 m) or Pathfinder (1 in = 5 ft). In feet mode every length readout is in feet, sliders step in clean feet, and edge-height nudges are 1 ft (Ctrl 0.1 ft). Terrain is still stored in metres, so saved files work either way.
- Fix: elevation labels now show on the fitted map (at least 9 px on screen); before, they only appeared when zoomed in, though they always printed.
- Divider line between the title and Open all / Close all.
- Removed the subtitle under the page title.
- Open all and Close all buttons under the title open or close every side-panel section at once.
- New map and Seed moved from the bar above the map to the top of the side panel's first section, renamed from Map preset to Map; its menu is now labelled Preset.
- Draw line, Show lines and Lines active moved from the bar above the map to the top of the Adjustment lines section; the Line 1, Line 2 jump links stay above the map.
- Layered print section: one board per major contour for stacked 1/8 in cardboard or 3/16 in foamboard terrain, with height per board, vertical exaggeration, boards needed (tiles across x down x layers), tallest stack and page count.
- Version numbers in the page footer, saved terrain files and PDF margin labels, and this changelog.

### 0.8.0 (2026-12-12)

- Map zoom (100% to 400%), grab-and-slide panning, and a topo-style scale bar with scale ratio and contour interval.
- Printable square grid (with continuous, tile-origin and tile-center alignment, later continuous only).
- Hover info box with tile name and x, y, z (metres, with inches), and an Info toggle beside the scale bar.
- "Updating map…" spinner while the map recalculates; PDF export progress bar.
- Flatland preset; contour cap so very steep maps stay responsive; slope-table warning when map edge heights tilt the map.
- Channel and Topography sliders shown in metres; tile label guide moved to a pop-up beside the map; edge-matching help moved under Map edge heights.

### 0.7.0 (2026-12-12)

- Map presets (Gentle snowfield, Wind-drift country, Glacier valley, Crevasse field, Dry meltwater gully, Highland plateau, Pressure ridges) and a two-click Reset all.
- Reset buttons on every slider; side panel reordered (colours first, print last); Save/Load terrain wording.
- Keyboard nudging for map edge heights (1 m, Ctrl 0.1 m) and crevasse angles (10°, Ctrl 1°).
- Gameplay crevasses narrower, spaced apart and optionally oriented between a min and max angle.
- Crevices run along or across the contours, taper to points and are never wider than 5% of their length; "cracks" renamed "crevices".
- Formulas section in this README.

### 0.6.0 (2026-12-12)

- Slope statistics using Speight slope classes, for the whole map and the selected tile.
- Adjustment-line glow (purple, darker where stronger), dark purple lines with white borders, end-point elevation labels, line toggles and jump links beside the map, crosshair over a selected line.
- Absolute map edge elevations with italic labels on the map; | marks tiles reached by a line.
- Colour presets (day, night red, night pink, blueprint, mono) and a paper colour; variable-width black crevices.
- Per-tile editing removed (selection kept for exports and stats).

### 0.5.0 (2026-12-12)

- Fixed map mode: one continuous terrain cut into tiles that each have one place.
- Map edge heights.
- Adjustment lines: drawn on the map, RMS-scaled height change from start to end, inverse-distance falloff, pull low and high (push away when low is above high), presets, saved in the terrain model.

### 0.4.0 (2026-12-12)

- Map scale in metres per inch, with relief, contour interval and channel depth in real metres, elevation labels in metres and a live ground-coverage and slope readout.
- Gameplay crevasses wide enough for a miniature.

### 0.3.0 (2026-12-12)

- Flow band and crevasse density sliders for the channel.
- Project split into index.html, css/style.css and one JavaScript file per section; README; zip download.

### 0.2.0 (2026-12-12)

- Channel across the whole map, as an ice flow (U-shaped) or a dry river (V-shaped), carved into the terrain.
- Tile label guide; MIT license; link to the GitHub repository.

### 0.1.0 (2026-12-12)

- Browser designer for arctic terrain tiles: matched-edge contours, crevices and crevasse fields, swappable and physical tile sets, 9.75 x 7.75 in and 18.75 x 11.75 in tiles, true-size PDF with trim marks and multi-sheet splitting, 300 dpi PNG export.

## Source

https://github.com/ledlogic/arctic-terrain

## License

MIT License, copyright (c) 2026 Jeff Conrad. See `LICENSE`.
