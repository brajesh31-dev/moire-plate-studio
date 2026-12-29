# Moiré Plate Studio

![Original Moiré Plate cover](site/art/cover.svg)

Independent fictional quiet print portfolio and actual symbolic two-grating geometry workbench. Two transparent line layers overlap in one fixed mathematical square. No optical experiments, wave physics, instrument calibration, physical measurement or production guidance is provided.

## Contents
- [Live site](https://brajesh31-dev.github.io/moire-plate-studio/)
- [Plate archive](site/work.html)
- [Grating bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact geometry
The fixed square covers [−48,48]². For normal angle θ, set n=(cosθ,sinθ) and perpendicular direction v=(−sinθ,cosθ). Each implicit line n·p=d has d=k×spacing+offset. Parameterize p=n*d+t*v and intersect both square-axis intervals to determine the positive-length segment. Pure point tangencies are excluded. Grating A uses normal0°, spacing12, offset0; B has seven angles, three spacings and three offsets. Angles refer to normals, not line directions.

SVG maps each synthetic coordinate to 200+3.5×coordinate. Both transparent line layers have independent visibility. Counts and lengths sum all visible positive segments, including coincident lines from different layers. Length is synthetic coordinate units, not a physical measurement or an optical interference calculation.

Default Oblique gives A9+B9=18 segments, length1629.537. Orthogonal90°/16/−6 gives A9+B6=15, length1440.000; B only6, length576.000. Stagger45°/8/+6 gives26, length2015.997.

## Interaction
Native select controls and checkboxes change draft only. Apply commits both geometric parameters and visibility. Undo restores up to30 prior states; Reset clears history and returns to Oblique. Archive links pass one allowlisted preset key. No state persists or uses personal data.

```mermaid
flowchart LR
 A[Draft geometry and visibility] --> B[Apply and history]
 B --> C[Implicit lines]
 C --> D[Clip square]
 D --> E[Transparent SVG layers]
 D --> F[Counts and length]
```

## Development and verification
Runtime has no dependencies or external assets; uses local HTML/CSS/ES modules and SVG. Node24 tests compare all63 geometry settings via an independent direct-edge intersection oracle and all252 visibility states. It checks counts, exact endpoints, lengths, normalization and history.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Actual hosted browser checks SVG endpoints and positive line length, computed stroke and opacity, actual visibility, numeric receipts, keyboard/touch, draft/apply/undo/reset, archive, page artwork, 404, overflow and errors at four widths in both motion preferences. Pages verifies before deployment; CodeQL scans JavaScript and Actions. Actual final hosted results must be observed independently.

## Provenance
The public official Framer [Creative2tudio](https://www.framer.com/marketplace/templates/creative2tudio/) listing informed broad quiet editorial portfolio hierarchy only. Original graphics, text, layout and source are independently authored, without copied templates, media or fonts. No actual client, optical equipment, commercial service, audio, release, license grant or package distribution.
