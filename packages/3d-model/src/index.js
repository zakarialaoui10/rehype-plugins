import { visit } from 'unist-util-visit';

import { parseModel } from './parse.js';
import { validateModel } from './validate.js';

export default function rehype3DModel(options = {}) {
  return (tree, file) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'pre' || !parent) return;

      const code = node.children?.find(
        (child) => child.type === 'element' && child.tagName === 'code'
      );
      if (!code) return;

      const className = code.properties?.className ?? [];
      const classes = Array.isArray(className) ? className : [className];
      if (!classes.includes('language-3d-model')) return;

      try {
        const config = validateModel(parseModel(code.children
          .map((child) => child.value ?? '')
          .join('')));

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