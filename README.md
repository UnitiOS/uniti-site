# Uniti OS — the site

The front page of Uniti OS, and later its documentation, served as a static site. It is not part of the system: the system and its specification live in their own repositories.

| Folder | Holds |
|---|---|
| [`design/`](design/README.md) | Assets the pages use as separate files. **Public once merged** — see its README |
| `private/uniti-landing-components/` | **The design**, given by the system's owner: the reference for every page, kept as given |
| `private/` | Assets not final or not ours to publish. **Never committed** (listed in `.gitignore`); kept on the machine only |
| `site/` | The pages themselves, once written |

**Hosting:** GitHub Pages first, as a trial, free for a public repository, with the domain once it is bought. AWS stays an open option: the site is plain static files, so it can move.

**How changes land:** through a request to merge; only the system's owner merges, after looking at the pages. The visual design is the system's owner's to judge.

## Status

| Step | Status |
|---|---|
| The repository, its protection | Done |
| The design's assets | Received (kept in `private/`) |
| The pages — four: Story, Open source vision, Who we are, Build with us | — |
| On line with the domain | — |
