// Keeps the state and the page URL in step.

export function readUrl() {
  const params = new URL(location.href).searchParams;
  const paper = params.get('paper') || undefined;
  return {
    view: paper ? 'paper' : params.get('view') === 'publications' ? 'publications' : 'map',
    site: params.get('site') || undefined,
    paper,
    search: params.get('q') || '',
  };
}

function stateUrl({ view, site, paper, search }) {
  const url = new URL(location.href);
  const values = {
    view: view === 'publications' && view,
    paper: view === 'paper' && paper,
    q: view !== 'map' && search,
    site,
  };
  for (const [name, value] of Object.entries(values)) {
    url.searchParams.delete(name);
    if (value) url.searchParams.set(name, value);
  }
  return url.href;
}

export function syncUrl(state) {
  let previous;
  state.subscribe(current => {
    // The first URL and each typed letter should not become steps in the history.
    const replace = !previous || ['view', 'site', 'paper'].every(name => current[name] === previous[name]);
    previous = { ...current };
    const url = stateUrl(current);
    if (url === location.href) return;
    try {
      history[replace ? 'replaceState' : 'pushState'](null, '', url);
    } catch {
      // A sandboxed frame may not change its URL. The app works without it.
    }
  });
  window.addEventListener('popstate', () => state.set(readUrl()));
}
