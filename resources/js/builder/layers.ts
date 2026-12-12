import type { OutlineNode } from './tree';

/** Walk backwards through the flattened outline, skipping unrelated siblings. */
export function layerPath(nodes: OutlineNode[], selected: OutlineNode['ref'] | null): OutlineNode[] {
    if (!selected) return [];
    const index = nodes.findIndex(({ ref }) => ref.kind === selected.kind && ref.id === selected.id);
    const path: OutlineNode[] = [];
    let depth = nodes[index]?.depth ?? -1;
    for (let i = index; i >= 0 && depth >= 0; i--) {
        const node = nodes[i]!;
        if (node.depth === depth) {
            path.unshift(node);
            depth--;
        }
    }
    return path;
}

/** Search keeps each match's ancestry so even deeply nested results have context. */
export function visibleLayers(nodes: OutlineNode[], query: string, collapsed: ReadonlySet<string>): OutlineNode[] {
    const term = query.trim().toLowerCase();
    const ancestors: number[] = [];
    const matches = new Set<number>();
    const visible: OutlineNode[] = [];

    nodes.forEach((node, index) => {
        ancestors.length = node.depth;
        if (term) {
            if (`${node.label} ${node.ref.kind} ${node.content ?? ''}`.toLowerCase().includes(term)) {
                matches.add(index);
                ancestors.forEach(parent => matches.add(parent));
            }
        } else if (!ancestors.some(parent => collapsed.has(nodes[parent]!.ref.id))) {
            visible.push(node);
        }
        ancestors[node.depth] = index;
    });

    return term ? nodes.filter((_, index) => matches.has(index)) : visible;
}
