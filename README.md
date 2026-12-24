# Longevity Map

A map of longevity clinics, companies, and aging research centers, with a searchable library of publications.
It is an [Aspectarus](https://github.com/swormald/aspectarus) app: it combines viewers and databases from other
repos, which `manifest.json` pins under `uses`, and adds the logic that links them.

## How it works

There is one state object:

    { view: 'map' | 'publications' | 'paper', site, paper, search }

- `app/app.js` opens the pinned repos and passes every state change to the views.
- `app/url-state.js` keeps the state and the page URL in step: `?site=<id>`, `?view=publications&q=<search>`,
  `?paper=<id>&q=<search>`.
- `app/map.js` shows the site panel and the globe. `app/publications.js` shows the search and the paper reader.

A click in a panel or a viewer only changes the state. The views then update from it.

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
[publications](https://github.com/swormald/aspectarus-db-longevity-publications) and
[globe](https://github.com/swormald/aspectarus-viewer-3d-globe).

## License

[GPL-3.0](LICENSE). A repo that copies this code must use the same license.
