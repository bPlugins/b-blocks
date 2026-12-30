import { useCallback, useEffect, useState } from 'react';
import { sanitizeHtml } from '../../../utils/sanitizeHtml';
import { headingTags } from '../../utils/functions';

const useHeadingElements = (tagName, titleTag, titleText, titleSl, titleHeadingSl, blockWrapper, isPostChanged) => {
  const [content, setContent] = useState([]);
  const [savedElements, setSavedElements] = useState(null); // null: the headings are not read yet

  const processHeadingElement = useCallback((headingElement) => {
    if (headingElement.className === titleHeadingSl) return null;

    return {
      contents: headingElement.textContent,
      tag: headingElement.tagName,
      id: headingElement.querySelector('[id^="bppb-heading-anchor-"]')?.getAttribute("id"),
    };
  }, []);

  const addAnchorsToHeadings = useCallback((headingElements) => {
    Array.from(headingElements).forEach((headingElement, index) => {
      if (headingElement.className == titleHeadingSl) return;
      if (headingElement?.children) {
        const anchors = Array.from(headingElement.children).filter(child => child.getAttribute("id")?.startsWith("bppb-heading-anchor-"));
        const span = anchors[0] || headingElement.ownerDocument.createElement("span");
        span.setAttribute("id", `bppb-heading-anchor-${index}`);
        anchors.slice(1).forEach(anchor => anchor.remove());
        if (!anchors.length) {
          headingElement.insertAdjacentElement("afterbegin", span);
        }
      }
    });
  }, []);

  const processTitleHeading = useCallback((removeAttrHeading, titleText) => {
    if (!removeAttrHeading) return;

    if (removeAttrHeading.tagName.toLowerCase() !== "div") {
      const removeSpan = removeAttrHeading.querySelector("span");
      removeSpan?.remove();
    }

    removeAttrHeading.innerHTML = sanitizeHtml( titleText );
  }, []);

  useEffect(() => {
    const fetchAndProcessHeadings = () => {
      const doc = blockWrapper?.current?.ownerDocument || document;
      const root = doc.querySelector(".wp-block-post-content");
      if (!root) return;

      const selectorString = headingTags(tagName).join(", ");
      const headingElements = selectorString ? root.querySelectorAll(selectorString) : [];
      if (!headingElements.length) {
        setSavedElements([]);
        setContent([]);
        return;
      }

      // The anchors come first, so the list is read once, with its ids
      addAnchorsToHeadings(headingElements);

      // Process heading elements
      const elements = Array.from(headingElements)
        .map(processHeadingElement)
        .filter(Boolean);

      setSavedElements(elements);

      // Process title
      const title = document.querySelector(titleSl);
      const removeAttrHeading = title?.querySelector(titleTag);
      processTitleHeading(removeAttrHeading, titleText);

      setContent(headingElements);
    };

    fetchAndProcessHeadings();
  }, [tagName, titleTag, titleText, titleSl, processHeadingElement, addAnchorsToHeadings, processTitleHeading, blockWrapper, isPostChanged]); // Read again with the first change: blocks that load their content (Posts) are ready then.

  return { savedElements, content };
};

export default useHeadingElements;