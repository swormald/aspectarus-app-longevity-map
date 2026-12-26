// Opens the Longevity Map on Aspectarus's stage, and keeps the page's address and title in step.
import { openManifest, openStage } from 'https://swormald.github.io/aspectarus/v1/core.js';
import { readUrl, writeUrl } from './url.js';

const map = { dbs: ['sites'], viewer: 'globe/light', record: undefined };
const papers = { dbs: ['publications'], viewer: 'gallery/wall', record: undefined };

async function start() {
  const repo = await openManifest(new URL('../manifest.json', document.baseURI));
  let { place: shown, search: startSearch } = readUrl(map, papers);

  const stage = await openStage(document.querySelector('main'), repo, {
    place: shown,
    search: startSearch,
    header: document.querySelector('header'),
    onChange({ place, records, search }) {
      const record = records.find(({ id }) => id === place.record);
      document.title = [record?.name ?? record?.title, 'Longevity Map'].filter(Boolean).join(' · ');
      const moved = ['viewer', 'record'].some(name => place[name] !== shown[name]);
      shown = place;
      writeUrl(place, search, moved);
    },
  });
  window.addEventListener('popstate', () => stage.go(readUrl(map, papers).place));
  document.querySelector('#status').hidden = true;
}

start().catch(error => {
  console.error(error);
  document.querySelector('#status').textContent = `The app could not load. ${error.message}`;
});
