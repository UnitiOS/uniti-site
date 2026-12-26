# Uniti OS — the site

The front page of Uniti OS, and later its documentation, served as a static site. It is not part of the system: the system and its specification live in their own repositories.

| Folder | Holds |
|---|---|
| `src/` | **The design's pages, as given by the system's owner**, with only the changes the system's owner asked for (below): Story (`index.html`), Open source vision, The next stage, Who we are, Build with us, and their runtime `js/dc-lite.js`. Edit the pages here |
| `site/` | **What is published**: built from `src/` by `tools/build.mjs`; never edited by hand |
| `tools/` | The build and the checks (Node 22 and Chrome; no other dependency) |
| [`design/`](design/README.md) | Assets the pages use as separate files. **Public once merged** — see its README |
| `private/` | The design as delivered, and anything not final. **Never committed** (listed in `.gitignore`); kept on the machine only |

## Build and check

```
node tools/build.mjs     # src/ -> site/
node tools/check.mjs     # site/ is the design, unchanged
node tools/brand.mjs     # the tab icon and the share image, into design/ (only when the logo or the Atlas changes)
```

**The build** opens each page of `src/` in headless Chrome, writes its first render into the page's markup, and keeps the design's script, which attaches to that markup and runs the page as before. So the text is in the page itself — readable without JavaScript and by search engines — and the page behaves exactly as the design does.

**The checks**, for each page:

| Check | Passes when |
|---|---|
| The script attaches | The design's script attaches to the written markup, with no error |
| Same markup | After the script runs, the page's markup is the same as the design's page |
| Same behaviour | After clicking every button and sending the form, the page is the same as the design's |
| Without JavaScript | The page holds the same text the design shows |
| Phone menu | On a phone, the menu opens from its button and closes with Esc, the focus moving into it and back |
| Same pixels | Screenshots on a computer (1440 px) and a phone (390 px) are identical to the design's, pixel for pixel, with animations stilled at the same moment. Each page is shown in a frame exactly that wide: headless Chrome makes no window narrower than about 500 px |

The screenshots are left in `.check/` (not committed). At every request to merge, CI runs the build and the checks; its screenshots are kept with the run.

## Hosting

**GitHub Pages first, as a trial**: at every merge into `main` that changes `site/`, the workflow `pages` publishes `site/`. **AWS stays an open option**: the site is plain static files, so it can move. The domain comes once it is bought.

**How changes land:** through a request to merge; only the system's owner merges, after looking at the pages. The visual design is the system's owner's.

## Changes to the design

Only what the system's owner asked for.

| Page | Change | Why |
|---|---|---|
| Open source vision | The disclaimer's close button closes it | In the design it did nothing: its handler was written `{closeDisc}`, one brace short |
| Story | The tab's title is "Project Uniti" | In the design it read "Uniti: black landing with Atlas", the mock-up's working name |
| Story, on a phone | The menu wraps onto a second line; the opening text wraps to the screen, clear of the side label "Story"; the opening section grows if its text needs it | The opening text ran past the screen's edge and was cut, and the menu's buttons were squeezed. Rules for screens up to 860 px only: on a computer the page is unchanged, pixel for pixel |
| Every page, in the head | A tab icon, a short description, and a share image | Asked for by the system owner, who chose the icon and the image. The description is each page's own opening text. The share image's address is the GitHub Pages one, `https://unitios.github.io/uniti-site/`: it changes when the domain comes |
| Every page, on a phone (up to 600 px) | One margin of 24 px for the name, the menu and the text; the menu as a block of two by two, its buttons of one height and taller to touch; less empty space above the first heading; headings that break evenly. Story: the ASCII Atlas shown whole between the menu and the opening text, fading into it, in place of a faint slice of its arm, and the side label "Story" hidden. Who we are: each label above its text. Open source vision: the drifting lines behind the opening text fainter | The system owner found the phone view rough and asked for it to be polished. On tablets and computers every page is unchanged, pixel for pixel |
| Every page, on a phone (up to 600 px) | The four buttons give way to one button "Menu", which opens a full-screen list of the pages, numbered, the current one marked; "Close" or Esc closes it. A bar with the name and the button slides in while the visitor scrolls up, and away while they scroll down (`src/js/menu.js`). Without JavaScript the four buttons stay. Story and Open source vision: the opening heading larger (32 px), the text under it smaller (15 px). Story: the Atlas fades softly behind the name at the top | Asked for by the system owner, who chose the menu, the sizes and the fade from mock-ups |
| Every page, in the head | One share image, wide (1200 × 630), in the arrangement of the square one: the logo and the name large in the middle, the Atlas faint behind, at the same size and place. The Atlas is whole on the right of the sphere, where the front page's is cut. The square image is no longer listed | Asked for by the system owner, who chose the image from mock-ups. Two images made Discord show a gallery of both; apps that show a square, such as WhatsApp, cut it from the middle and show what the square showed |
| Open source vision, on a phone | The menu wraps below the name, as on Who we are and Build with us | The menu ran past the screen's edge. Rules for screens up to 760 px only |
| Story | The diagram "living networks" — five nested networks, Cells to Planet, with one strand of DNA through them — in chapter 02, after "…Now technology and organisations can carry that same DNA.", where the system owner's text places it. It is the design's component `DnaHelix`, as given. For a visitor who has turned motion off, it stands still, as Story's other animations do | Asked for by the system owner, who added the component to the design. On a phone it is shown as given, smaller; the system owner judges it by looking |
| Every page | Every link to GitHub — in the menu, the footer, and Build with us's text — leads to the organisation's page, `https://github.com/UnitiOS`, in place of the specification's repository | Asked for by the system owner: the organisation's page now has a profile that explains the project and leads to each repository, the progress included. The address changes when the organisation is renamed |
| Every page | The text revised by the system owner (14 Dec 2026). Story: wording in chapters 01–04 and the last, a tenth capability "Clarity in work", "That starts with a foundation no one can enclose." and "This story is still being written." as standalone lines. Open source vision: eight principles, the eighth "Everything aligned to one shared purpose"; chapter 04's wording; the pledge in three paragraphs; nine questions, three of them new, in a new order; "None of this can be built alone." before the button. Who we are: purpose, vision and mission. Build with us: the line above the form | Asked for by the system owner, from their revised text of the four pages. Every new line, item and question uses the design's own markup; no new style. The roadmap, the expected date and the contact address are unchanged |
| Story, Open source vision | The text revised by the system owner (22 Dec 2026). Story: chapter 01's two paragraphs on why software became silos and what AI needs; the ten capabilities rewritten, in a new order, and the paragraph after them; wording in chapters 06 and 07; "This story of who owns the digital future is still being written."; the side label "Story", without "Draft 0.1". Open source vision: the eighth principle "Everything tested for flourishing", chapter 05's measures, chapter 07 named "Common questions" and "Q&A", and a tenth question, "Why does everything on Uniti have to be open source?". Who we are and Build with us: their text is unchanged | Asked for by the system owner, from their revised text of the pages. Followed word for word; every new line uses the design's own markup |
| The next stage | **A new page**, `next-stage.html`, as given in the system owner's design: ten slides with arrows and a counter. Its text is the system owner's of 22 December, word for word. Its links to GitHub lead to the organisation's page, as on every page. For a visitor who has turned motion off, the diagram stands still and the slides change without sliding | Asked for by the system owner |
| The next stage, on a phone and a tablet | On a phone, the name, the menu and the opening as on the other pages. Up to 760 px, each card is as tall as its text and the arrows stand above it. From 761 to 960 px, a card grows when its text needs it. Up to 960 px, the summary's stages are in lines under each field. The images and the diagram are hidden up to 760 px, as in the design | In the design the menu and the text were cut, and the summary's stages lay over each other. The system owner approved the change; on a computer the page is as given |
| Open source vision | In the sources, the words "the next stage of evolution" lead to The next stage | The new page needs a way in, and its own button leads back here. No word is added |
| Story | In chapter 02, after "…Now technology and organisations can carry that same DNA.", a button "Explore the next stage →" leads to The next stage, in the style of the page's other buttons | Approved by the system owner (26 Dec 2026): the link in Open source vision's sources is small and easy to miss |
| Every page | The footer's links are the same: Story, GitHub, Contact. Story, Who we are and Build with us gain "Story"; The next stage has "GitHub" in place of "Open source vision". Up to 600 px, the three stand together on a line under the copyright, which no longer leaves them room | The system owner's list of links (26 Dec 2026) |

## Status

| Step | Status |
|---|---|
| The repository, its protection | Done |
| The design | Received (in `private/`), its pages in `src/` |
| The pages — five, the design unchanged | Built, checked |
| GitHub Pages, as a trial | On line since 2026-12-12: `https://unitios.github.io/uniti-site/` |
| On line with the domain | — |
