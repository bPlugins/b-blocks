/* Override of bpl-tools v3.1.2 Components/Utility/BBlocksAds.js. Why: the upstream line advertises bBlocks inside bBlocks. No block uses it, but Components/index.js re-exports it, so its text reached the translation template. Remove when bpl-tools drops it. */

const BBlocksAds = () => null;

export default BBlocksAds;
