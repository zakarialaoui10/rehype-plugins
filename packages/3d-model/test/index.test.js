import { describe, expect, it } from 'vitest';
import rehype3DModel from '../src/index.js';

function createTree(language, value) {
  return {
    type: 'root',
    children: [
      {
        type: 'element',
        tagName: 'pre',
        properties: {},
        children: [
          {
            type: 'element',
            tagName: 'code',
            properties: { className: [`language-${language}`] },
            children: [{ type: 'text', value }],
          },
        ],
      },
    ],
  };
}

describe('rehype3DModel', () => {
  it('transforms a 3D model code block and applies defaults', () => {
    const tree = createTree(
      '3d-model',
      'format: gltf\nsrc: /models/city.glb\nheight: 500'
    );

    rehype3DModel({
      defaults: { controls: true, height: 450 },
    })(tree, {});

    const model = tree.children[0];
    expect(model.tagName).toBe('div');
    expect(model.properties.className).toContain('rehype-3d-model');
    expect(model.properties.dataRehype3dModel).toBe('');
    expect(JSON.parse(model.properties.dataModel)).toEqual({
      controls: true,
      height: 500,
      format: 'gltf',
      src: '/models/city.glb',
    });
  });

  it('leaves other fenced code blocks unchanged', () => {
    const tree = createTree('yaml', 'format: gltf');

    rehype3DModel()(tree, {});

    expect(tree.children[0].tagName).toBe('pre');
  });
});
