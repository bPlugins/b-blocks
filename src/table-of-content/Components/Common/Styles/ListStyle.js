import { isValidCSS } from "../../../../../../bpl-tools/utils/getCSS";
import { sanitizeCSSValue } from '../../../../../../bpl-tools/utils/common';
const ListStyle = ({ attributes, id }) => {
    const { sticky, slideTitle, slideList, boxList } = attributes;
    const blockWrapper = `#${id}`;
    const listBlWrapper = `${blockWrapper} .bblocks-tbcn-list-container`;
    const titleWrapper = `${listBlWrapper} .bblocks-tbcn-list-title`;
    const title = `${titleWrapper} .bblocks-tbcn-list-title-heading`;
    const listItems = `${listBlWrapper} .bblocks-tbcn-list-items`;
    const list = `${listItems} .bblocks-tbcn-list-item`;

    return (
        <style>
            {`
    ${title}{
    padding-top:${sanitizeCSSValue(slideTitle.space.desktop)};
    padding-bottom:${sanitizeCSSValue(slideTitle.spaceBottom.desktop)};
    }
    ${list}{
    margin-bottom:${sanitizeCSSValue(slideList.space.desktop)};
    }
    ${list}>a::before{
    background-color:${sanitizeCSSValue(boxList.nBarColor ? boxList.nBarColor : "#ccc")} !important;
    }
    ${list} a.item-active::before{
    background-color:${sanitizeCSSValue(boxList.hBarColor)} !important;
    }
    ${list}>a:hover::before{
    background: ${sanitizeCSSValue(boxList.hBarColor)} !important;
    }
    ${list}>a{
    color:${sanitizeCSSValue(boxList.nTxtColor)};
    font-size:${sanitizeCSSValue(slideList.fontSize.desktop)}
    }
    ${list}>a:hover {
    color: ${sanitizeCSSValue(boxList.hTxtColor)} !important;
    }
    ${list} a.item-active{
    color: ${sanitizeCSSValue(boxList.hTxtColor)} !important;
    }
    ${listBlWrapper}.sticky {
    ${isValidCSS("width", sticky.width.desktop)}
    z-index: ${sanitizeCSSValue(sticky.zIndex.desktop)} !important;
    position:fixed;
    }

    ${["left", "right"]
                    .map(
                        (val) => `${listBlWrapper}.sticky.${val}{
    ${val}:${sanitizeCSSValue(sticky[val].desktop)};
    }`
                    )
                    .join("")}

    ${["top", "bottom"]
                    .map(
                        (val) => `${listBlWrapper}.sticky.${val}{
    ${val}:${sanitizeCSSValue(sticky[val].desktop)}
    }`
                    )
                    .join("")}
    ${sticky.verticalAlign === "center" ? `${listBlWrapper}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}

    @media screen and (min-width: 1024px) {
    ${title}{
    padding-top:${sanitizeCSSValue(slideTitle.space.desktop)};
    padding-bottom:${sanitizeCSSValue(slideTitle.spaceBottom.desktop)}
    }
    ${list}{
    margin-bottom:${sanitizeCSSValue(slideList.space.desktop)};
    }
    ${list}>a{
    font-size:${sanitizeCSSValue(slideList.fontSize.desktop)}
    }

    ${listBlWrapper}.sticky {
    z-index: ${sanitizeCSSValue(sticky.zIndex.desktop)} !important;
    position:${sanitizeCSSValue(sticky?.device.includes("Desktop") ? "fixed" : "initial")};
    }

    ${["left", "right"]
                    .map(
                        (val) => `${listBlWrapper}.sticky.${val}{
    ${val}:${sanitizeCSSValue(sticky[val].desktop)};
    }`
                    )
                    .join("")}

    ${["top", "bottom"]
                    .map(
                        (val) => `${listBlWrapper}.sticky.${val}{
    ${val}:${sanitizeCSSValue(sticky[val].desktop)}
    }`
                    )
                    .join("")}

    ${sticky.verticalAlign === "center" ? `${listBlWrapper}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}

    }
    @media only screen and (min-width:641px) and (max-width: 1024px) {

    ${title}{
    padding-top:${sanitizeCSSValue(slideTitle.space.tablet)};
    padding-bottom:${sanitizeCSSValue(slideTitle.spaceBottom.tablet)}
    }
    ${list}{
    margin-bottom:${sanitizeCSSValue(slideList.space.tablet)};
    }
    ${list}>a{
    font-size:${sanitizeCSSValue(slideList.fontSize.tablet)}
    }
    ${listBlWrapper}.sticky {
    ${isValidCSS("width", sticky.width.tablet)}
    z-index: ${sanitizeCSSValue(sticky.zIndex.tablet)} !important;
    position:${sanitizeCSSValue(sticky?.device.includes("Tablet") ? "fixed" : "initial")};
    }
    ${["left", "right"]
                    .map(
                        (val) => `${listBlWrapper}.sticky.${val}{
    ${val}:${sanitizeCSSValue(sticky[val].tablet)};
    }`
                    )
                    .join("")}
    ${["top", "bottom"]
                    .map(
                        (val) => `${listBlWrapper}.sticky.${val}{
    ${val}:${sanitizeCSSValue(sticky[val].tablet)}
    }`
                    )
                    .join("")}

    ${sticky.verticalAlign === "center" ? `${listBlWrapper}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}

    }
    @media only screen and (max-width: 640px) {
    ${title}{
    padding-top:${sanitizeCSSValue(slideTitle.space.mobile)};
    padding-bottom:${sanitizeCSSValue(slideTitle.spaceBottom.mobile)};
    }
    ${list}{
    margin-bottom:${sanitizeCSSValue(slideList.space.mobile)};
    }
    ${list}>a{
    font-size:${sanitizeCSSValue(slideList.fontSize.mobile)}
    }
    ${listBlWrapper}.sticky {
    ${isValidCSS("width", sticky.width.mobile)}
    z-index: ${sanitizeCSSValue(sticky.zIndex.mobile)} !important;
    position:${sanitizeCSSValue(sticky?.device.includes("Mobile") ? "fixed" : "initial")};
    }

    ${["left", "right"]
                    .map(
                        (val) => `${listBlWrapper}.sticky.${val}{
    ${val}:${sanitizeCSSValue(sticky[val].mobile)};
    }`
                    )
                    .join("")}
    ${["top", "bottom"]
                    .map(
                        (val) => `${listBlWrapper}.sticky.${val}{
    ${val}:${sanitizeCSSValue(sticky[val].mobile)}
    }`
                    )
                    .join("")}

    ${sticky.verticalAlign === "center" ? `${listBlWrapper}.sticky.center{top:50%;  transform: translateY(-50%)}` : null}
    }
`}
        </style>
    );
};

export default ListStyle;
