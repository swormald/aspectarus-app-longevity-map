// The panel: a searchable list of sites or papers, and the details of the one that is selected.
const find = selector => document.querySelector(selector);
const panel = find('.panel');
const toggle = find('.panel-toggle');
const input = find('#search');
const list = find('#entries');

function element(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter(Boolean));
  return node;
}

// Links in the data may only lead to web pages.
function webLink(address, label) {
  const url = URL.canParse(address) ? new URL(address) : undefined;
  if (!['https:', 'http:'].includes(url?.protocol)) return;
  const host = url.hostname.replace(/^www\./, '');
  return element('a', { href: url.href, target: '_blank', rel: 'noopener noreferrer' }, label && element('span', { textContent: label }), host);
}

const rows = entries => element('dl', {}, ...entries.filter(([, value]) => value)
  .map(([name, value]) => element('div', {}, element('dt', { textContent: name }), element('dd', { textContent: value }))));

const shortAuthors = authors => {
  const [first, ...others] = (authors ?? '').split(',');
  return others.length ? `${first} et al.` : first;
};

const kinds = {
  sites: {
    find: 'Find a site',
    choose: 'Choose a site',
    other: 'Publications',
    sort: (a, b) => a.location.localeCompare(b.location) || a.name.localeCompare(b.name),
    title: site => site.name,
    note: site => site.location,
    text: site => `${site.name} ${site.location}`,
    details: site => [
      element('p', { textContent: site.location }),
      rows([
        ['Address', site.address],
        ['Institution', site.institutionName === site.name ? undefined : site.institutionName],
        ['Focus', site.focus],
        ['Site type', site.type],
      ]),
      webLink(site.website, 'Official website'),
      site.sources?.length && element('section', { className: 'sources' },
        element('strong', { textContent: 'References' }), ...site.sources.map(source => webLink(source))),
    ],
  },
  publications: {
    find: 'Title, author, DOI, or PMID',
    choose: 'Choose a paper',
    other: 'Map',
    // Papers that can be read here come first.
    sort: (a, b) => Boolean(b.pdf_asset) - Boolean(a.pdf_asset),
    title: paper => paper.title,
    note: paper => [shortAuthors(paper.author_citation), paper.year].filter(Boolean).join(' · '),
    text: ({ title, author_citation, journal, year, id, identifiers }) =>
      [title, author_citation, journal, year, id, identifiers?.doi, identifiers?.pmid].join(' '),
    details: paper => [
      element('p', { textContent: paper.author_citation }),
      rows([['Journal', paper.journal], ['Year', paper.year]]),
      webLink(paper.record_url, 'Publication page'),
    ],
  },
};

// On phones the panel is a drawer that shows only a name until it is expanded.
function setExpanded(expanded) {
  panel.toggleAttribute('data-expanded', expanded);
  toggle.setAttribute('aria-expanded', String(expanded));
  toggle.setAttribute('aria-label', expanded ? 'Hide details' : 'Show details');
}

export function createPanel({ onSelect, onSwitch, onSearch }) {
  let kind;
  let byId = new Map();
  let texts = new Map();
  let typing;

  const matches = ({ id }) => texts.get(id).includes(input.value.trim().toLowerCase());

  function filterList() {
    for (const row of list.children) row.hidden = !matches(row.firstChild.dataset);
  }

  function search() {
    filterList();
    onSearch(input.value, matches);
  }

  toggle.addEventListener('click', () => setExpanded(!panel.hasAttribute('data-expanded')));
  find('#switch').addEventListener('click', onSwitch);
  input.addEventListener('input', () => {
    clearTimeout(typing);
    typing = setTimeout(search, 150);
  });

  return {
    search,
    fill(name, records, text) {
      clearTimeout(typing);
      kind = kinds[name];
      byId = new Map(records.map(record => [record.id, record]));
      texts = new Map(records.map(record => [record.id, kind.text(record).toLowerCase()]));
      find('#switch').textContent = kind.other;
      input.placeholder = kind.find;
      input.setAttribute('aria-label', kind.find);
      input.value = text;
      list.replaceChildren(...[...records].sort(kind.sort).map(record => {
        const button = element('button', { type: 'button' }, kind.title(record), element('span', { textContent: kind.note(record) }));
        button.dataset.id = record.id;
        button.addEventListener('click', () => onSelect(record.id));
        return element('li', {}, button);
      }));
      filterList();
      list.scrollTop = 0;
    },
    // Marks a record in the list, shows its details and returns it.
    select(id) {
      const record = byId.get(id);
      find('#name').textContent = record ? kind.title(record) : kind.choose;
      find('#details').replaceChildren(...record ? kind.details(record).filter(Boolean) : []);
      if (record) setExpanded(true);
      for (const { firstChild: button } of list.children) {
        const selected = button.dataset.id === id;
        button.setAttribute('aria-pressed', String(selected));
        if (selected) button.parentElement.scrollIntoView({ block: 'nearest' });
      }
      return record;
    },
  };
}
