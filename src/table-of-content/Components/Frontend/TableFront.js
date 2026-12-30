import { useEffect, useRef, useState } from "react";
import DynamicTag from '../../../../../bpl-tools/Components/DynamicTag/DynamicTag';
import { bullets, collapseIcons, expandIcons } from "../../utils/commonOptions";
import NoHeading from "../Common/NoHeading/NoHeading";
import Style from "../Common/Styles/Style";
import useHeading from "../hooks/useHeading";
import RenderNestedList from '../Common/RenderNestedList';
import { headingTree, withIds } from '../../utils/functions';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';

const TableFront = ({ attributes, id }) => {
    const accordion = useRef();
    const titleRef = useRef();
    const accordionPanel = useRef();
    const [toggle, setToggle] = useState(false);
    const [contentsAttr, setContentsAttr] = useState();
    const [accordionHeight, setAccordionHeight] = useState();
    const { header, title, tagName, minimize, markup, isNested=false } = attributes;
    const [headings] = useState(() => withIds(attributes.headings));

    useHeading(tagName, headings)
    useEffect(() => {
        setAccordionHeight(accordionPanel?.current?.scrollHeight + "px");
    }, []);

    const nestedHeadings = isNested ? headingTree(headings) : headings;

    return <>
        <Style toggle={toggle} attributes={attributes} id={id} />
        <div ref={accordion} className="bblocks-tbcn-accordion">
            <div ref={titleRef} onClick={() => setToggle(!toggle)} className="bblocks-tbcn-accordion-title">
                <DynamicTag className="bblocks-tbcn-content-table-title" style={{ margin: "0", color: header.txtColor }} tagName={['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div', 'span'].includes(title?.tag) ? title.tag : 'h3'} dangerouslySetInnerHTML={{ __html: sanitizeHtml( title?.text ) }} />
                {minimize.toggle && <>{!toggle ? collapseIcons.map(({ value: val, icon }) => val === minimize.collapseIcon && icon) : expandIcons.map(({ value: val, icon }) => val === minimize.expandIcon && icon)}</>}
            </div>
            <div
                ref={accordionPanel}
                style={{
                    height: toggle ? (minimize.toggle ? "0px" : accordionHeight) : accordionHeight,
                }}
                className="bblocks-tbcn-panel"
            >
                {headings?.length > 0 ? (<>
                    <RenderNestedList
                        items={nestedHeadings}
                        markup={markup}
                        bullets={bullets}
                        contentsAttr={contentsAttr}
                        setContentsAttr={setContentsAttr}
                        className='bblocks-tbcn-panel-table-container-order-list'
                    />
                </>
                ) : (
                    <NoHeading />
                )}
            </div>
        </div>
    </>
};

export default TableFront;
