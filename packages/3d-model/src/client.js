import { tags } from 'ziko/dom';

import { renderModel } from './renderer.js';

const mounted = new WeakSet();

async function mount(container) {
  if (mounted.has(container)) return;

  mounted.add(container);

  try {
    const config = JSON.parse(
      container.dataset.model
    );

    await renderModel(container, config);
  } catch (error) {
    console.error('[rehype-3d-model]', error);

    container.replaceChildren(
      tags.p(
        { role: 'alert' },
        `Unable to load 3D model: ${error.message}`
      ).dom
    );

    container.classList.add('rehype-3d-model-error');
  }
}

export function mount3DModels(root = document) {
  root.querySelectorAll(
    '[data-rehype3d-model]'
  ).forEach(mount);
}

if (typeof document !== 'undefined') {
  const start = () => {
    mount3DModels();

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;

          if (node.matches?.('[data-rehype3d-model]')) {
            mount(node);
          }

          mount3DModels(node);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, {
      once: true,
    });
  } else {
    start();
  }
}