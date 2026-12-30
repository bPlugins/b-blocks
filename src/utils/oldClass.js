// Until 2.2.1 the blocks printed short class names (alert, flipBox) next to their own. includes/RegisterBlocks.php
// prints this flag only on a site that had bBlocks content before, because its custom CSS may use them.
const oldClass = name => true === window.bBlocksOldClassNames ? ` ${name}` : '';

export default oldClass;
