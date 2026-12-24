// The map view: the site panel and the globe.
import { loadDb } from 'https://swormald.github.io/aspectarus/v1/core.js';
import { setWebLink } from './links.js';
import { createViewer } from './viewer.js';

const find = selector => document.querySelector(selector);
const status = find('#map-status');
const panel = find('.site-panel');
const toggle = find('.panel-toggle');
const search = find('#site-search');
const list = find('#site-entries');

// On phones the panel is a drawer that shows only the site's name until it is expanded.
function setExpanded(expanded) {
  panel.toggleAttribute('data-expanded', expanded);
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.setAttribute('aria-label', expanded ? 'Hide details' : 'Show details');
  scrollToSelected();
}

function filterList() {
  const query = search.value.trim().toLowerCase();
  for (const row of list.children) row.hidden = !row.textContent.toLowerCase().includes(query);
}

function fillList(sites, onSelect) {
  const sorted = [...sites].sort((left, right) =>
    left.location.localeCompare(right.location) || left.name.localeCompare(right.name));
  list.replaceChildren(...sorted.map(site => {
    const row = document.createElement('li');
    const button = document.createElement('button');
    const location = document.createElement('span');
    button.type = 'button';
    button.dataset.id = site.id;
    location.textContent = site.location;
    button.append(site.name, location);
    button.addEventListener('click', () => onSelect(site.id));
    row.append(button);
    return row;
  }));
  filterList();
}

function scrollToSelected() {
  const button = list.querySelector('[aria-pressed="true"]');
  if (!button) return;
  const viewport = list.getBoundingClientRect();
  const row = button.getBoundingClientRect();
  if (row.top < viewport.top) list.scrollTop += row.top - viewport.top;
  else if (row.bottom > viewport.bottom) list.scrollTop += row.bottom - viewport.bottom;
}

function markInList(id) {
  for (const { firstChild: button } of list.children) {
    const selected = button.dataset.id === id;
    button.setAttribute('aria-pressed', String(selected));
    if (selected && button.parentElement.hidden) {
      search.value = '';
      filterList();
    }
  }
  scrollToSelected();
}

function setDetail(name, value) {
  const field = find(`#site-${name}`);
  field.textContent = value ?? '';
  field.parentElement.hidden = !value;
}

function showCard(site) {
  find('.site-card').hidden = false;
  find('#site-name').textContent = site.name;
  find('#site-location').textContent = site.location;
  setDetail('address', site.address);
  setDetail('institution', site.institutionName === site.name ? undefined : site.institutionName);
  setDetail('focus', site.focus);
  setDetail('type', site.type);

  const website = find('#site-website');
  const domain = setWebLink(website, site.website);
  website.hidden = !domain;
  website.setAttribute('aria-label', `Visit ${site.name} website (opens in a new tab)`);
  find('#site-website-domain').textContent = domain || '';

  const links = (site.sources ?? []).flatMap(source => {
    const link = document.createElement('a');
    link.textContent = setWebLink(link, source) || '';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    return link.href ? [link] : [];
  });
  find('#site-references div').replaceChildren(...links);
  find('#site-references').hidden = !links.length;
}

export function createMap(uses, state) {
  const select = site => {
    state.set({ site });
    setExpanded(true);
  };
  const showGlobe = createViewer(find('#globe'), uses.globe, select);
  let loading;
  let sitesById;
  let shown;

  toggle.addEventListener('click', () => setExpanded(!panel.hasAttribute('data-expanded')));
  search.addEventListener('input', filterList);
  find('#show-publications').addEventListener('click', () => state.set({ view: 'publications' }));

  async function load() {
    const [sites, earth] = await Promise.all([loadDb(uses.sites), loadDb(uses.earth)]);
    const records = sites.flatMap(entry => entry.records);
    sitesById = new Map(records.map(site => [site.id, site]));
    fillList(records, id => {
      // Choosing the current site again brings the globe back to it.
      if (id === shown) moveGlobe(id);
      select(id);
    });

    const { site } = state.get();
    const linked = sitesById.has(site);
    showSite(site);
    if (linked) setExpanded(true);
    await showGlobe({ data: [...sites, ...earth], selected: shown });
    status.hidden = true;
    // Without a site in the URL, the globe stays on its own view of the world.
    if (linked) moveGlobe(shown);
  }

  function moveGlobe(id) {
    showGlobe({ selected: id }).catch(() => {});
  }

  function showSite(id) {
    const site = sitesById.get(id) ?? sitesById.values().next().value;
    if (!site || site.id === shown) return false;
    shown = site.id;
    markInList(shown);
    showCard(site);
    return true;
  }

  return function showMap({ site }) {
    loading ??= load().catch(error => {
      console.error(error);
      status.hidden = false;
      status.textContent = sitesById
        ? 'The globe could not load. You can still explore sites in the panel.'
        : 'The sites could not load. Reload the page to try again.';
    });
    if (sitesById && showSite(site)) moveGlobe(shown);
  };
}
