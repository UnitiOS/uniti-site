# The design's assets

Assets the pages use as separate files: images, logos, icons, fonts. The design itself, as given by the system's owner, is kept in `private/` and is the reference for every page.

**Everything in this folder becomes public once merged.** Where an asset comes from is written below, when it is known.

| File | What | Source |
|---|---|---|
| `icon.svg`, `icon-32.png`, `apple-touch-icon.png` | The tab icon (and the icon a phone keeps on its home screen): the logo of the pages, white on their black | Made by `tools/brand.mjs` from the logo in `src/index.html` |
| `share.png` | The image shown when a link to the site is shared (1200 × 630): the name, the line "By humanity, for humanity." and the ASCII Atlas, in the pages' colours and fonts | Made by `tools/brand.mjs` from the front page's logo and ASCII Atlas |
| `share-square.png` | The same, square (800 × 800), for the apps that show a square, such as WhatsApp and Signal, often small and with rounded corners: the logo and the name large in the middle, the Atlas faint behind. Pages list it second, after `share.png` | Made by `tools/brand.mjs` |

The build copies these files into `site/img/`.
