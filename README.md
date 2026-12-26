# Longevity Map

A map of longevity clinics, companies, and aging research centers, with a searchable library of publications.
It is an [Aspectarus](https://github.com/swormald/aspectarus) app: it combines viewers and databases from other
repos, which `manifest.json` pins under `uses`, and adds the logic that links them.

## How it works

- `references.json` links the places: swap between the light globe, the dark globe and the flat map, and between three
  walls of papers, zoom in from the sites to the papers and on to one paper, and step to the next or previous paper.
- Aspectarus's stage shows the place and follows those links. The app has no code for that.
- `app/panel.js` is the list, search and details beside the stage. `app/app.js` connects the two.
- `app/url.js` keeps the page URL in step: `?site=<id>`, `?viewer=<name>`, `?view=publications`, `?paper=<id>` and
  `?q=<search>`.

## Run it locally

There is no build step. Serve the repo root and open `/app/`:

    python3 -m http.server 8000

Then go to http://localhost:8000/app/.

## Update a pin

In `manifest.json`, set the `revision` of an entry in `uses` to the full commit SHA you want, and put the same SHA in
its `manifest` URL.

## Data and licences

The app stores no data. Sources and licences are listed in the repos it uses:
[research sites](https://github.com/swormald/aspectarus-db-longevity-research-sites),
[publications](https://github.com/swormald/aspectarus-db-longevity-publications),
[globe](https://github.com/swormald/aspectarus-viewer-3d-globe) and
[flat map](https://github.com/swormald/aspectarus-viewer-2d-map).

## License

[GPL-3.0](LICENSE). A repo that copies this code must use the same license.
