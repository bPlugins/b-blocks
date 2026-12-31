import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import CursorEffects from './cursor/Effects/CursorEffects';
import Cursor from './cursor/Shape/Cursor';
import useCursorVisibility from './hooks/useCursorVisibility';
import { useFilterCursorData } from './hooks/useFilterCursorData';
import useWPAjax from './utils/useWPAjax';

import "./style.scss";
import { isSet } from './utils/common';

const CustomCursor = ({ cursorInfo }) => {
  // The site-wide settings come with the page (cursor.php); the request is only a fallback for older cached pages.
  const inlineSettings = window.bBlocksCursorDataConfig?.settings;
  const { data, isLoading } = useWPAjax('bBlocks_get_cursor_data_settings', { nonce: window.bBlocksCursorDataConfig?.nonce }, undefined !== inlineSettings);
  const [cursorData, setCursorData] = useState(inlineSettings ?? null);
  const isCursorVisible = useCursorVisibility();
  const [state, setState] = useState(cursorInfo);

  useEffect(() => {
    document.addEventListener('bBlocksCursorCustomEventOnCursor', function (e) {
      setState(e.detail.data);
    });
  }, [])

  const filteredData = useFilterCursorData(state, cursorData);
  const { enableCursor = true } = filteredData || {};

  useEffect(() => {
    if (!isLoading && data) {
      setCursorData(data);
    }
  }, [data, isLoading]);

  const cursorCssVar = {
    ...((isSet(filteredData?.shape?.customImg?.img) && filteredData?.source == "predefined") && { cursor: `url(${filteredData?.shape?.customImg?.img}), pointer` }),
    ...(filteredData?.source == "shape" && { cursor: enableCursor || !['follow', 'blob', 'dot', 'elastic'].includes(filteredData?.shape?.type) ? "auto" : "none" }),
    ...((isSet(filteredData?.shape?.customImg?.url) && filteredData?.source == "customUrl") && { cursor: `url(${filteredData?.shape?.customImg?.url}), pointer` }),
  }

  useEffect(() => {
    if (window.self === window.top && cursorCssVar?.cursor) {
      const body = document.body;
      body.style.cursor = cursorCssVar.cursor;
    }
  }, [filteredData])

  return <>
    {
      filteredData?.source == "shape" && <>
        {(filteredData?.shape?.type && filteredData?.shape?.type !== 'ribbon' && isCursorVisible) ? <Cursor shape={filteredData?.shape} domEl={window} eventEl={window} rect={{}} key={filteredData?.shape?.type} /> : null}
      </>
    }
    {filteredData?.effect?.type && <CursorEffects effect={filteredData?.effect} key={filteredData?.effect?.type} />}
  </>


};

export default CustomCursor;

document.addEventListener('DOMContentLoaded', () => {

  const cursorEl = document.querySelector('#bBlocksCursorData[data-cursor]');
  let cursorData = null;
  try {
    cursorData = JSON.parse(cursorEl?.dataset.cursor || 'null');
  } catch {
    // Settings that cannot be read: the site-wide cursor shows.
  }

  if (cursorData) {
    const root = createRoot(cursorEl);
    root.render(<CustomCursor cursorInfo={cursorData} />);
    cursorEl.removeAttribute('data-cursor')

  } else {
    // Check if we're in the top-level window (not in an iframe)
    if (window.self === window.top) {
      const dom = document.createElement('div');
      document.body.appendChild(dom);
      const root = createRoot(dom);
      root.render(<CustomCursor />);
    }
  }
})
