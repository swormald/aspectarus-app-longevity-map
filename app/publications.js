// The publications view (search and gallery) and the paper view (reader).
import { loadDb } from 'https://swormald.github.io/aspectarus/v1/core.js';
import { createViewer } from './viewer.js';

const find = selector => document.querySelector(selector);
const search = find('#publication-search');
const galleryStatus = find('#publications-status');
const paperStatus = find('#paper-status');

function searchText({ title, author_citation, journal, year, id, identifiers }) {
  return [title, author_citation, journal, year, id, identifiers?.doi, identifiers?.pmid].join(' ').toLowerCase();
}

async function load(uses) {
  const entries = await loadDb(uses.publications);
  // Papers that can be read here come first.
  return entries.map(entry => ({
    ...entry,
    records: [...entry.records].sort((a, b) => Boolean(b.pdf_asset) - Boolean(a.pdf_asset)),
    texts: new Map(entry.records.map(record => [record.id, searchText(record)])),
  }));
}

// The same entries with only the records that pass the test.
function filterEntries(entries, test) {
  return entries.map(({ format, url, records, texts }) => ({
    format, url, records: records.filter(record => test(record, texts.get(record.id))),
  }));
}

export function createPublications(uses, state) {
  const showGallery = createViewer(find('#gallery'), uses.gallery, paper => state.set({ view: 'paper', paper }));
  const showReader = createViewer(find('#reader'), uses.reader);
  let loading;
  let entries;
  let shownSearch;
  let shownPaper;
  let typing;

  find('#show-map').addEventListener('click', () => state.set({ view: 'map' }));
  find('#back-to-publications').addEventListener('click', () => state.set({ view: 'publications', paper: undefined }));
  search.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(() => state.set({ search: search.value }), 150);
  });

  async function showResults(text) {
    if (text === shownSearch) return;
    shownSearch = text;
    const query = text.trim().toLowerCase();
    const data = filterEntries(entries, (record, recordText) => recordText.includes(query));
    const count = data.flatMap(entry => entry.records).length;
    const total = entries.flatMap(entry => entry.records).length;
    galleryStatus.textContent = `${count} of ${total} publications`;
    await showGallery({ data });
  }

  async function showPaper(id) {
    const data = filterEntries(entries, record => record.id === id).filter(entry => entry.records.length);
    const paper = data[0]?.records[0];
    find('#reader').hidden = !paper;
    paperStatus.textContent = paper ? '' : 'This paper is not in the database.';
    if (!paper) return;
    document.title = `${paper.title} · Longevity Map`;
    if (id === shownPaper) return;
    shownPaper = id;
    await showReader({ data, selected: id });
  }

  return async function showPublications({ view, paper, search: text }) {
    const isPaper = view === 'paper';
    const status = isPaper ? paperStatus : galleryStatus;
    document.title = 'Publications · Longevity Map';
    if (search.value !== text) search.value = text;
    try {
      if (!entries) status.textContent = 'Loading publications…';
      entries = await (loading ??= load(uses));
      const now = state.get();
      if (now.view !== view || now.paper !== paper || now.search !== text) return;
      await (isPaper ? showPaper(paper) : showResults(text));
    } catch (error) {
      console.error(error);
      status.textContent = 'The publications could not load. Reload the page to try again.';
    }
  };
}
