// The panel and the page URL. The stage shows the place, and follows the links in references.json.
import { openManifest, openStage } from 'https://swormald.github.io/aspectarus/v1/core.js';
import { createPanel } from './panel.js';
import { readUrl, writeUrl } from './url.js';

const map = { dbs: ['sites'], viewer: 'globe/light', record: undefined };
const papers = { dbs: ['publications'], viewer: 'gallery/gallery', record: undefined };

async function start() {
  const repo = await openManifest(new URL('../manifest.json', document.baseURI));
  let { place: shown, search } = readUrl(map, papers);
  let kind;
  let stage;

  const panel = createPanel({
    onSelect: record => stage?.go({ record }),
    onSwitch: () => stage?.go(kind === 'sites' ? papers : map),
    onSearch(text, test) {
      search = text;
      stage?.filter(test);
      writeUrl(shown, search);
    },
  });

  stage = await openStage(document.querySelector('#stage'), repo, {
    place: shown,
    onChange({ place, records }) {
      if (kind !== place.dbs[0]) {
        // A search belongs to the list it was typed in.
        if (kind) search = '';
        kind = place.dbs[0];
        panel.fill(kind, records, search);
      }
      const record = panel.select(place.record);
      document.title = [record?.title, 'Longevity Map'].filter(Boolean).join(' · ');
      const moved = ['viewer', 'record'].some(name => place[name] !== shown[name]);
      shown = place;
      writeUrl(place, search, moved);
    },
  });
  if (search) panel.search();
  window.addEventListener('popstate', () => stage.go(readUrl(map, papers).place));
  document.querySelector('#status').hidden = true;
}

start().catch(error => {
  console.error(error);
  document.querySelector('#status').textContent = `The app could not load. ${error.message}`;
});
