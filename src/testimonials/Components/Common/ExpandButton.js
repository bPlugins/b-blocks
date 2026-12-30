import oldClass from '../../../utils/oldClass';

const ExpandButton = ({ attributes, expanded, onChange }) => {
  const { elements } = attributes;
  const { expandBtn, expandText, collapseText } = elements;

  return expandBtn && <span className={`bBlocksTestimonialsExpandBtn${oldClass('expandBtn')}`} type="button" onClick={onChange}>
    {expanded ? collapseText : expandText}
  </span>
}

export default ExpandButton;