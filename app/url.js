// Keeps the page URL in step: ?site=<id>, ?view=publications, ?paper=<id>, ?viewer=<name> and ?q=<search>.

export function readUrl(map, papers) {
  const params = new URL(location.href).searchParams;
  const search = params.get('q') || '';
  const paper = params.get('paper');
  if (paper) return { search, place: { ...papers, viewer: 'reader/reader', record: paper } };
  if (params.get('view') === 'publications') return { search, place: papers };
  return { search, place: { ...map, viewer: params.get('viewer') || map.viewer, record: params.get('site') || undefined } };
}

export function writeUrl({ dbs, viewer, record }, search, push = false) {
  const url = new URL(location.href);
  const onMap = dbs[0] === 'sites';
  const values = {
    site: onMap && record,
    viewer: onMap && viewer !== 'globe/light' && viewer,
    paper: viewer === 'reader/reader' && record,
    view: viewer === 'gallery/gallery' && 'publications',
    q: search,
  };
  for (const [name, value] of Object.entries(values)) {
    url.searchParams.delete(name);
    if (value) url.searchParams.set(name, value);
  }
  if (url.href === location.href) return;
  try {
    history[push ? 'pushState' : 'replaceState'](null, '', url);
  } catch {
    // A sandboxed frame may not change its URL. The app works without it.
  }
}
