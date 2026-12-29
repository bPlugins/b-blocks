// The heading tags to list. Anything else in the setting would stop querySelectorAll() with an error.
export const headingTags = (tagName) => (Array.isArray(tagName) ? tagName : []).filter(tag => /^h[1-6]$/i.test(tag));

// Posts saved with 2.2.0 or older can have headings without an id.
export const withIds = (headings) => (Array.isArray(headings) ? headings : []).map((heading, i) => ({ ...heading, id: heading.id || `bppb-heading-anchor-${i}` }));

export const headingTree = (headings) => {
    const root = [];
    const stack = [{ level: 0, children: root }];

    headings.forEach((heading) => {
        const level = parseInt(String(heading.tag).replace('H', ''), 10);

        const node = { ...heading, children: [] };
        while (stack.length > 1 && stack[stack.length - 1].level >= level) {
            stack.pop();
        }
        stack[stack.length - 1].children.push(node);
        stack.push({ level, children: node.children });
    });

    return root;
};