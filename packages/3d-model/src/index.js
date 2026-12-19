import { visit } from 'unist-util-visit';

import { parseModel } from './parse.js';
import { validateModel } from './validate.js';

export default function rehype3DModel(options = {}) {
  return (tree, file) => {
    visit(tree, 'code', (node, index, parent) => {
      if (node.lang !== '3d-model' || !parent) return;

      try {
        const config = validateModel(parseModel(node.value));

        const element = {
          type: 'element',
          tagName: 'div',
          properties: {
            className: ['rehype-3d-model'],
            dataRehype3dModel: '',
            dataModel: JSON.stringify({
              ...options.defaults,
              ...config,
            }),
          },
          children: [],
        };

        parent.children[index] = element;
      } catch (error) {
        file.fail(
          `rehype-3d-model: ${error.message}`,
          node
        );
      }
    });
  };
}