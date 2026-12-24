// Opens the pinned repos and connects the state to the views.
import { createState, openManifest, openUses } from 'https://swormald.github.io/aspectarus/v1/core.js';
import { createMap } from './map.js';
import { createPublications } from './publications.js';
import { readUrl, syncUrl } from './url-state.js';

const views = {
  map: document.querySelector('#map-view'),
  publications: document.querySelector('#publications-view'),
  paper: document.querySelector('#paper-view'),
};

async function start() {
  const uses = await openUses(await openManifest(new URL('../manifest.json', document.baseURI)));
  const state = createState(readUrl());
  const showMap = createMap(uses, state);
  const showPublications = createPublications(uses, state);
  syncUrl(state);

  let shownView;
  state.subscribe(current => {
    if (current.view !== shownView) {
      for (const [name, view] of Object.entries(views)) view.inert = name !== current.view;
      if (shownView) views[current.view].focus();
      shownView = current.view;
    }
    if (current.view === 'map') {
      document.title = 'Longevity Map';
      showMap(current);
    } else {
      showPublications(current);
    }
  });
}

start().catch(error => {
  console.error(error);
  document.querySelector('#map-status').textContent = `The app could not load. ${error.message}`;
});
