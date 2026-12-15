import { isValidCSS } from "../../../../../../bpl-tools/utils/getCSS";
import { sanitizeCSSValue } from '../../../../../../bpl-tools/utils/common';

const Style = ({ attributes, id }) => {
  const { header, boxList, markup, sticky } = attributes;
  const blockWrapper = `#${id}`;
  const accordion = `${blockWrapper} .bblocks-tbcn-accordion`;
  const titleWrapper = `${accordion} .bblocks-tbcn-accordion-title`;
  // eslint-disable-next-line no-unused-vars
  const title = `${titleWrapper} .bblocks-tbcn-content-table-title`;
  const panelWrapper = `${accordion} .bblocks-tbcn-panel`;
  const panelLists = `${panelWrapper} .bblocks-tbcn-panel-table-container-order-list`;
  const panelItem = `${panelLists} .bblocks-tbcn-panel-table-list-items`;

  const listSl = `${blockWrapper} ol li a.bblocks-tbcn-table-content-anchor-list`;
  return (
    <>
      <style>
        {`
        ${listSl}:hover{
          color:${sanitizeCSSValue(boxList.hTxtColor)} !important; 
          text-decoration:${sanitizeCSSValue(boxList.hTxtDecoration ? "underline" : "none")} !important;
        }
        ${panelWrapper} :where(ol){
          list-style:none !important;
        }
        ${listSl}{
          color:${sanitizeCSSValue(boxList.nTxtColor)} !important;
          text-decoration:${sanitizeCSSValue(boxList.nTxtDecoration ? "underline" : "none")};

        }
        ${accordion}.sticky {
        ${isValidCSS("width", sticky.width.desktop)}
          z-index: ${sanitizeCSSValue(sticky.zIndex.desktop)} !important;
          position:fixed;
        }
        ${["left", "right"]
            .map(
              (val) => `${accordion}.sticky.${val}{
            ${val}:${sanitizeCSSValue(sticky[val].desktop)};
          }`
            )
            .join("")}
        ${panelLists} .bblocks-tbcn-list-item-content{
          display:flex;
          align-items:center;
          gap:5px;
        }
      ${["top", "bottom"]
            .map(
              (val) => `${accordion}.sticky.${val}{
        ${val}:${sanitizeCSSValue(sticky[val]?.desktop)}
        }`
            )
            .join("")}
        ${sticky.verticalAlign === "center" ? `${accordion}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}
      ${markup.view === "decimal"
            ? `
          
        ${panelLists}{
          list-style-type:none;
          margin:0px;
        }
        ${panelItem}::marker{
          color:${sanitizeCSSValue(markup.color)};
          font-size:${sanitizeCSSValue(markup.markupSize.desktop)};
        }
        ${panelItem} .bblocks-tbcn-list-item-content>span{
          color:${sanitizeCSSValue(markup.color)};
          font-size:${sanitizeCSSValue(markup.markupSize.desktop)};
        }
        ${panelItem} .bblocks-tbcn-list-item-content{
          gap:0px;
        }
        `
            : `
        ${panelLists}{
          list-style-type:none;
        }
        ${panelItem} .bblocks-tbcn-list-item-content>span>svg{
          color:${sanitizeCSSValue(markup.color)};
          fill:${sanitizeCSSValue(markup.color)};
          height:${sanitizeCSSValue(markup.markupSize.desktop)} !important;
        }
        `
          }
      ${titleWrapper}{
        background:${sanitizeCSSValue(header.bgColor)};
        border-bottom: ${sanitizeCSSValue(header.separatorWidth)}px solid ${sanitizeCSSValue(header.separatorColor)};
        margin-bottom:-2px;
      }
      ${titleWrapper}>svg{
        fill:${sanitizeCSSValue(header.iconColor)}
      }
      ${accordion}>.panel{
        ${boxList.maxHeight.desktop > 0 ? "max-height:" + boxList.maxHeight.desktop + "px;" : ""}
        ${boxList.maxHeight.desktop > 0 ? "overflow-y:auto;" : ""}
        
        
      }
      ${listSl}.item-active{
        color:${sanitizeCSSValue(boxList.hTxtColor)} !important;
      }
      ${panelItem}{
        padding-top:${sanitizeCSSValue(boxList.padding.desktop?.top)};
        padding-bottom:${sanitizeCSSValue(boxList.padding.desktop?.bottom)};
        padding-right:${sanitizeCSSValue(boxList.padding.desktop?.right)};
      }
      ${panelLists}{
        padding-left:${sanitizeCSSValue(boxList.padding.desktop?.left)};
      }
      @media screen and (min-width: 1024px) {
        ${accordion}.sticky {
          z-index: ${sanitizeCSSValue(sticky.zIndex.desktop)} !important;
          position:${sanitizeCSSValue(sticky?.device.includes("Desktop") ? "fixed" : "initial")};
        }
        ${["left", "right"]
            .map(
              (val) => `${accordion}.sticky.${val}{
            ${val}:${sanitizeCSSValue(sticky[val].desktop)};
          }`
            )
            .join("")}
        ${["top", "bottom"]
            .map(
              (val) => `${accordion}.sticky.${val}{
        ${val}:${sanitizeCSSValue(sticky[val].desktop)}
        }`
            )
            .join("")}
        ${sticky.verticalAlign === "center" ? `${accordion}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}
        ${panelWrapper}{
          ${boxList.maxHeight.desktop > 0 ? "max-height:" + boxList.maxHeight.desktop + "px;" : ""}
          ${boxList.maxHeight.desktop > 0 ? "overflow-y:auto;" : ""}
      }
      ${panelItem}{
        padding-top:${sanitizeCSSValue(boxList.padding.desktop?.top)};
        padding-bottom:${sanitizeCSSValue(boxList.padding.desktop?.bottom)};
        padding-right:${sanitizeCSSValue(boxList.padding.desktop?.right)};
      }
      ${panelLists}{
        padding-left:${sanitizeCSSValue(boxList.padding.desktop?.left)};
      }
      ${markup.view === "decimal"
            ? `
        ${panelItem}::marker{
          font-size:${sanitizeCSSValue(markup.markupSize.desktop)};
        }
        `
            : `
        ${panelLists}{
          list-style-type:none;
        }

        ${panelItem} .bblocks-tbcn-list-item-content>span>svg{
          color:${sanitizeCSSValue(markup.color)};
          fill:${sanitizeCSSValue(markup.color)};
          height:${sanitizeCSSValue(markup.markupSize.desktop)} !important;
        }
        `
          }
      }
      @media only screen and (min-width:641px) and (max-width: 1024px){
        ${accordion}.sticky {
        ${isValidCSS("width", sticky.width.tablet)}
          z-index: ${sanitizeCSSValue(sticky.zIndex.tablet)} !important;
          position:${sanitizeCSSValue(sticky.device.includes("Tablet") ? "fixed" : "initial")};
        }
      ${["left", "right"]
            .map(
              (val) => `${accordion}.sticky.${val}{
          ${val}:${sanitizeCSSValue(sticky[val].tablet)};
        }`
            )
            .join("")}
        ${["top", "bottom"]
            .map(
              (val) => `${accordion}.sticky.${val}{
        ${val}:${sanitizeCSSValue(sticky[val].tablet)}
        }`
            )
            .join("")}
        ${sticky.verticalAlign === "center" ? `${accordion}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}
        ${panelWrapper}{
          ${boxList.maxHeight.tablet > 0 ? "max-height:" + boxList.maxHeight.tablet + "px;" : ""}
          ${boxList.maxHeight.tablet > 0 ? "overflow-y:auto;" : ""}
        }
      ${panelItem}{
        padding-top:${sanitizeCSSValue(boxList.padding.tablet?.top)};
        padding-bottom:${sanitizeCSSValue(boxList.padding.tablet?.bottom)};
        padding-right:${sanitizeCSSValue(boxList.padding.tablet?.right)};
      }
      ${panelLists}{
        padding-left:${sanitizeCSSValue(boxList.padding.tablet?.left)};
      }
      ${markup.view === "decimal"
            ? `
        ${panelItem}::marker{
          font-size:${sanitizeCSSValue(markup.markupSize.tablet)};
        }
        `
            : `
        ${panelLists}{
          list-style-type:none;
        }
        ${panelItem}>span>svg{
          color:${sanitizeCSSValue(markup.color)};
          fill:${sanitizeCSSValue(markup.color)};
          height:${sanitizeCSSValue(markup.markupSize.tablet)} !important;
        }
        `
          }

      }
      @media only screen and (max-width: 640px) {
        ${accordion}.sticky {
        ${isValidCSS("width", sticky.width.mobile)}
          z-index: ${sanitizeCSSValue(sticky.zIndex.mobile)} !important;
          position:${sanitizeCSSValue(sticky.device.includes("Mobile") ? "fixed" : "initial")};
        }
        ${["left", "right"]
            .map(
              (val) => `${accordion}.sticky.${val}{
          ${val}:${sanitizeCSSValue(sticky[val].mobile)};
        }`
            )
            .join("")}
        ${["top", "bottom"]
            .map(
              (val) => `${accordion}.sticky.${val}{
          ${val}:${sanitizeCSSValue(sticky[val].mobile)}
          }`
            )
            .join("")}
          ${sticky.verticalAlign === "center" ? `${accordion}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}
        ${panelWrapper}{
          ${boxList.maxHeight.mobile > 0 ? "max-height:" + boxList.maxHeight.mobile + "px;" : ""}
          ${boxList.maxHeight.mobile > 0 ? "overflow-y:auto;" : ""}
        }
      ${panelItem}{
        padding-top:${sanitizeCSSValue(boxList.padding.mobile?.top)};
        padding-bottom:${sanitizeCSSValue(boxList.padding.mobile?.bottom)};
        padding-right:${sanitizeCSSValue(boxList.padding.mobile?.right)};
      }
      ${panelLists}{
        padding-left:${sanitizeCSSValue(boxList.padding.mobile?.left)};
      }
      ${markup.view === "decimal"
            ? `
        ${panelItem}::marker{
          font-size:${sanitizeCSSValue(markup.markupSize.mobile)};
        }
        `
            : `
        ${panelLists}{
          list-style-type:none;
        }
        ${panelItem} .bblocks-tbcn-list-item-content>span>svg{
          color:${sanitizeCSSValue(markup.color)};
          fill:${sanitizeCSSValue(markup.color)};
          height:${sanitizeCSSValue(markup.markupSize.mobile)} !important;
        }
        `
          }
      }
      `}
      </style>
    </>
  );
};

export default Style;
