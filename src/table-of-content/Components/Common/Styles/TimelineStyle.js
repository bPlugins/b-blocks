import { getMultiShadowCSS, isValidCSS } from '../../../../../../bpl-tools/utils/getCSS';
import { sanitizeCSSValue } from '../../../../../../bpl-tools/utils/common';

const TimelineStyle = ({ attributes, id }) => {
  const { sticky, slideTitle, slideList, boxList } = attributes;
  const blockSl = `#${id}`;
  const timelineSl = `${blockSl} .bblocks-tbcn-timeline-container`;
  const titleContainer = `${timelineSl} .bblocks-tbcn-timeline-title-container`;
  const timelineTitle = `${titleContainer} .bblocks-tbcn-timeline-title`;
  const timelineItems = `${timelineSl} .bblocks-tbcn-timeline-list-items`;
  const timelineItem = `${timelineItems} .bblocks-tbcn-timeline-list`;

  return <style>
    {`
${timelineItems} {
  border-left: 2px dashed ${sanitizeCSSValue(boxList.treeColor)};
}
${timelineTitle} {
  padding-top:${sanitizeCSSValue(slideTitle.space.desktop)};
  padding-bottom: ${sanitizeCSSValue(slideTitle.spaceBottom.desktop)};
}
${timelineItem} {
  margin-bottom:${sanitizeCSSValue(slideList.space.desktop)};
  margin-left:25px;
}

${timelineItem}>a {
  text-decoration: none;
  font-size:${sanitizeCSSValue(slideList.fontSize.desktop)}
}
${timelineItem} a.item-active{
  color:${sanitizeCSSValue(boxList.hTxtColor)} !important;
}
${timelineItem}>a.item-active::before{
  background-color:${sanitizeCSSValue(boxList.hTxtColor)}
}
${timelineItem}>a::before {
  width: ${sanitizeCSSValue(boxList.dotSize)}px;
  height: ${sanitizeCSSValue(boxList.dotSize)}px;
  -webkit-box-shadow: ${sanitizeCSSValue(getMultiShadowCSS(boxList.dotShadow))};
  box-shadow: ${sanitizeCSSValue(getMultiShadowCSS(boxList.dotShadow))};
}
${timelineItem}>a{
  color:${sanitizeCSSValue(boxList.nTxtColor)} !important;
}
${timelineItem}>a:hover {
  color:${sanitizeCSSValue(boxList.hTxtColor)} !important;
}

${timelineItem}>a:hover::before {
  background-color:${sanitizeCSSValue(boxList.hTxtColor)};
}
${timelineSl}.sticky {
${isValidCSS('width', sticky.width.desktop)}
  z-index: ${sanitizeCSSValue(sticky.zIndex.desktop)} !important;

  position:fixed;
}
${['left', 'right']
        .map(
          (val) => `${timelineSl}.sticky.${val}{
${val}:${sanitizeCSSValue(sticky[val].desktop)};
}`
        )
        .join('')}
${['top', 'bottom']
        .map(
          (val) => `${timelineSl}.sticky.${val}{
${val}:${sanitizeCSSValue(sticky[val].desktop)}
}`
        )
        .join('')}
${sticky.verticalAlign === 'center' ? `${timelineSl}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}


@media screen and (min-width: 1024px) {

${timelineTitle} {
  padding-top:${sanitizeCSSValue(slideTitle.space.desktop)};
  padding-bottom: ${sanitizeCSSValue(slideTitle.spaceBottom.desktop)};
}
${timelineItem} {
  margin-bottom:${sanitizeCSSValue(slideList.space.desktop)};
  margin-left:25px;
}
${timelineItem}>a {
  text-decoration: none;
  font-size:${sanitizeCSSValue(slideList.fontSize.desktop)}
}
${timelineSl}.sticky {
  z-index: ${sanitizeCSSValue(sticky.zIndex.desktop)} !important;
  position:${sanitizeCSSValue(sticky.device.includes('Desktop') ? 'fixed' : 'initial')};
}
${['left', 'right']
        .map(
          (val) => `${timelineSl}.sticky.${val}{
${val}:${sanitizeCSSValue(sticky[val].desktop)};
}`
        )
        .join('')}
${['top', 'bottom']
        .map(
          (val) => `${timelineSl}.sticky.${val}{
${val}:${sanitizeCSSValue(sticky[val].desktop)}
}`
        )
        .join('')}
${sticky.verticalAlign === 'center' ? `${timelineSl}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}  
}
@media only screen and (min-width:641px) and (max-width: 1024px) {
${timelineTitle} {
  padding-top:${sanitizeCSSValue(slideTitle.space.tablet)};
  padding-bottom: ${sanitizeCSSValue(slideTitle.spaceBottom.tablet)};
}
${timelineItem} {
  margin-bottom:${sanitizeCSSValue(slideList.space.tablet)};
}
${timelineItem}>a {
  font-size:${sanitizeCSSValue(slideList.fontSize.tablet)}
}
${timelineSl}.sticky {
${isValidCSS('width', sticky.width.tablet)}
  z-index: ${sanitizeCSSValue(sticky.zIndex.tablet)} !important;
  position:${sanitizeCSSValue(sticky.device.includes('Tablet') ? 'fixed' : 'initial')};
}

${['left', 'right'].map(
          (val) => `${timelineSl}.sticky.${val}{
${val}:${sanitizeCSSValue(sticky[val].tablet)};
}`
        )}

${['top', 'bottom']
        .map(
          (val) => `${timelineSl}.sticky.${val}{
${val}:${sanitizeCSSValue(sticky[val].tablet)}
}`
        )
        .join('')}
${sticky.verticalAlign === 'center' ? `${timelineSl}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}

}
@media only screen and (max-width: 640px) {

${timelineTitle} {
  padding-top:${sanitizeCSSValue(slideTitle.space.mobile)};
  padding-bottom: ${sanitizeCSSValue(slideTitle.spaceBottom.mobile)};
}
${timelineItem} {
  margin-bottom:${sanitizeCSSValue(slideList.space.mobile)};
}
${timelineItem}>a {
  font-size:${sanitizeCSSValue(slideList.fontSize.mobile)}
}
${timelineSl}.sticky {
${isValidCSS('width', sticky.width.mobile)}
  z-index: ${sanitizeCSSValue(sticky.zIndex.mobile)} !important;
  position:${sanitizeCSSValue(sticky.device.includes('Mobile') ? 'fixed' : 'initial')};
}

${['top', 'bottom']
        .map(
          (val) => `${timelineSl}.sticky.${val}{
${val}:${sanitizeCSSValue(sticky[val].mobile)}
}`
        )
        .join('')}
${sticky.verticalAlign === 'center' ? `${timelineSl}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}
${['left', 'right'].map(
          (val) => `${timelineSl}.sticky.${val}{
${val}:${sanitizeCSSValue(sticky[val].mobile)};
}`
        )}
}
`}
  </style>
};

export default TimelineStyle;
