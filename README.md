# cyborgshadow.com

Brandon's (CyborgShadow's) little home on the web: the games, a live mini Shidoku puzzle, an about section, and the privacy policy and terms the app stores link to.

Plain static files, no build step, no trackers, fonts self-hosted (SIL OFL, see `fonts/`). Hosted on GitHub Pages with the custom domain in `CNAME`.

- `engine.js` is a verbatim copy of the puzzle engine from [CyborgShadow/shidoku](https://github.com/CyborgShadow/shidoku) (`/*ENGINE*/` to `/*END*/`), and `shibas.js` copies its shiba artwork.
- Preview locally: `python3 -m http.server` and open http://localhost:8000.
- `admin/` is the private **Agent brain** at `/admin`: a Cloudflare Worker that only lets CyborgShadow's GitHub account in. Setup and details in [`admin/README.md`](admin/README.md).
