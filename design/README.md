# The design's assets

Assets the pages use as separate files: images, logos, icons, fonts. The design itself, as given by the system's owner, is kept in `private/` and is the reference for every page.

**Everything in this folder becomes public once merged.** Where an asset comes from is written below, when it is known.

| File | What | Source |
|---|---|---|
| `icon.svg`, `icon-32.png`, `apple-touch-icon.png` | The tab icon (and the icon a phone keeps on its home screen): the logo of the pages, white on their black | Made by `tools/brand.mjs` from the logo in `src/index.html` |
| `share-2.png` | The image shown when a link to the site is shared (1200 × 630), the only one the pages list: the logo and the name large in the middle, the Atlas faint behind, as in `share-square.png`, in the pages' colours and fonts | Made by `tools/brand.mjs` from the front page's logo and `tools/atlas-share.txt` |
| `share-square.png` | The same, square (800 × 800), with the front page's Atlas. No longer listed by the pages (two images make a gallery in Discord); kept as the model of `share-2.png` | Made by `tools/brand.mjs` |
| `next-stage-question.jpg`, `-organisations`, `-biology`, `-ecology`, `-systems`, `-planet`, `-philosophy` | The images beside the first seven slides of The next stage | From the system owner's design; the system owner approved publishing them (26 Dec 2026). Where they come from, and their licences, are still to be recorded here |

`tools/atlas-share.txt` is ASCII art made from a photo of the whole statue of Atlas, given by the system owner and kept in `private/` (not published). It is the same statue, seen from the same place, as the front page's ASCII Atlas, framed as `share-square.png` frames that one. Where the photo comes from, and its licence, are still to be recorded here.

A new share image takes a new name (`share-2.png`, then `share-3.png`): apps such as Discord keep their own copy of an image by its address, and would go on showing the old one.

The build copies these files into `site/img/`.
