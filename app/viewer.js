import { mountViewer } from 'https://swormald.github.io/aspectarus/v1/core.js';

// Returns show({ data, selected }), which mounts the viewer the first time and updates it after that.
export function createViewer(container, repo, onSelect) {
  let mounting;
  let latest;
  return async function show(options) {
    latest = options;
    const first = !mounting;
    mounting ??= mountViewer(container, repo, { ...options, onSelect });
    const viewer = await mounting;
    // Skip options that were replaced while the viewer was loading.
    if (!first && latest === options) viewer.update(options);
  };
}
