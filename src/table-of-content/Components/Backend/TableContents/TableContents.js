/* eslint-disable no-unused-vars */
import { useSelect } from "@wordpress/data";
import { useEffect, useRef, useState } from "react";
import DynamicTag from '../../../../../../bpl-tools/Components/DynamicTag/DynamicTag';
import { bullets, collapseIcons, expandIcons } from "../../../utils/commonOptions";
import NoHeading from "../../Common/NoHeading/NoHeading";
import Style from "../../Common/Styles/Style";
import useHeadingElements from "../../hooks/useHeadingElements";
import { headingTree, withIds } from '../../../utils/functions';
import RenderNestedList from '../../Common/RenderNestedList';
import { sanitizeHtml } from '../../../../utils/sanitizeHtml';
const TableContents = ({ attributes, setAttributes, id }) => {
    const [toggle, setToggle] = useState(true);
    const [contentsAttr, setContentsAttr] = useState();
    const { boxList, header, title, tagName, minimize, markup, isNested = false } = attributes;

    const accordion = useRef();
    const titleRef = useRef();
    const accordionPanel = useRef();

    const isPostChanged = useSelect((select) => select('core/editor')?.isEditedPostDirty?.() ?? true, []);
    const { content, savedElements } = useHeadingElements(tagName, title.tag, title.text, '.bblocks-tbcn-accordion-title', 'bblocks-tbcn-content-table-title', accordion, isPostChanged);


    useEffect(() => {
        // Only when a heading changed: writing the same list again, or only other ids, would mark the post as changed.
        // Opening a post does not write either: a list an older version saved is put right with the first change in the post.
        const list = (headings) => JSON.stringify(headings?.map(({ tag, contents }) => [tag, contents]));
        if (savedElements && isPostChanged && list(savedElements) !== list(attributes.headings)) {
            setAttributes({ headings: savedElements });
        }
    }, [savedElements]);

    useEffect(() => {
        const panel = accordionPanel.current;
        const handleClick = () => {
            const isPanelOpen = panel.style.height !== "0px";
            const newHeight = isPanelOpen ? "0px" : `${panel.scrollHeight}px`;

            panel.style.height = newHeight;
            setToggle(!isPanelOpen);
        };

        if (minimize.toggle) {
            titleRef.current.addEventListener("click", handleClick);
        }


        // Cleanup listener on unmount
        return () => titleRef.current?.removeEventListener("click", handleClick);
    }, [JSON.stringify(boxList), boxList.maxHeight, title.tag, tagName, markup.view, minimize.toggle]);

    const headings = savedElements || withIds(attributes.headings);
    const nestedHeadings = isNested ? headingTree(headings) : headings;
    return <>
        <Style attributes={attributes} id={id} />
        <div ref={accordion} className="bblocks-tbcn-accordion">
            <div ref={titleRef} className="bblocks-tbcn-accordion-title">
                <DynamicTag className="bblocks-tbcn-content-table-title" style={{ margin: "0", color: header.txtColor }} tagName={['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'span'].includes(title?.tag) ? title.tag : 'h3'} dangerouslySetInnerHTML={{ __html: sanitizeHtml( title?.text ) }} />

                {minimize.toggle && <>{toggle ? collapseIcons.map(({ value: val, icon }, idx) => val === minimize.collapseIcon && <span key={`expand-${idx}`}>{icon}</span>) : expandIcons.map(({ value: val, icon }, idx) => val === minimize.expandIcon && <span key={`expand-${idx}`}>{icon}</span>)}</>}
            </div>
            <div ref={accordionPanel} className="bblocks-tbcn-panel" >
                {content?.length > 1 ? (<>
                    <RenderNestedList
                        items={nestedHeadings}
                        markup={markup}
                        bullets={bullets}
                        contentsAttr={contentsAttr}
                        setContentsAttr={setContentsAttr}
                    />
                </>
                ) : (
                    <NoHeading />
                )}
            </div>
        </div>
    </>
};

export default TableContents;
