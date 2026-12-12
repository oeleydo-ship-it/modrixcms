import assert from 'node:assert/strict';
import test from 'node:test';
import { layerPath, visibleLayers } from '../../resources/js/builder/layers.ts';

const nodes = [
    { ref: { kind: 'section', id: 'intro' }, depth: 0, label: 'Intro' },
    { ref: { kind: 'section', id: 'plans' }, depth: 0, label: 'Plans' },
    { ref: { kind: 'row', id: 'row' }, depth: 1, label: 'Pricing' },
    { ref: { kind: 'column', id: 'basic' }, depth: 2, label: 'Basic' },
    { ref: { kind: 'column', id: 'pro' }, depth: 2, label: 'Pro' },
    { ref: { kind: 'block', id: 'signup' }, depth: 3, label: 'Button', content: 'Start your trial' },
];

test('the selected path skips siblings and clears after deletion', () => {
    const selected = nodes.at(-1).ref;
    assert.deepEqual(layerPath(nodes, selected).map(node => node.ref.id), ['plans', 'row', 'pro', 'signup']);
    assert.deepEqual(layerPath(nodes.slice(0, -1), selected), []);
    assert.deepEqual(layerPath(nodes, null), []);
});

test('page text search reveals matching layers and restores collapsed branches when cleared', () => {
    const collapsed = new Set(['plans']);
    const results = visibleLayers(nodes, ' YOUR Trial ', collapsed);
    assert.deepEqual(results.map(node => node.label), ['Plans', 'Pricing', 'Pro', 'Button']);
    assert.deepEqual(visibleLayers(nodes, '', collapsed), nodes.slice(0, 2));
});
