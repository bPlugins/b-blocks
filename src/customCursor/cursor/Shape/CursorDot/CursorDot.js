import { useEffect, useRef } from 'react';
import { useCursor } from '../../../hooks/useCursor';
import { isSet } from '../../../utils/common';
import { elasticOut, power2Out, power3Out, tween } from '../../../utils/tween';
import "./style.scss";
const CursorDot = ({
  size = 12,
  color = '#3B82F6',
  duration = 0.1,
  domEl = null, eventEl = window
}) => {
  const { cursorPosition, isClicking } = useCursor(domEl, eventEl);
  const dotRef = useRef(null);

  useEffect(() => {
    if (!dotRef.current) return;

    tween(dotRef.current, { x: cursorPosition.x, y: cursorPosition.y }, { duration, ease: power3Out });
  }, [cursorPosition]);

  useEffect(() => {
    if (!dotRef.current) return;

    if (isClicking) {
      tween(dotRef.current, { scale: 0.7 }, { duration: 0.2, ease: power2Out });
    } else {
      tween(dotRef.current, { scale: 1 }, { duration: 0.2, ease: elasticOut(0.3) });
    }
  }, [isClicking]);

  const followCursorStyle = {
    ...(isSet(size) && { "--bBlocks-cursor-dot-cursor-size": size + 'px' }),
    ...(isSet(color) && { "--bBlocks-cursor-dot-cursor-bg": color })
  };
  return (
    <div
      ref={dotRef}
      className={`bBlocks-cursor-dotCursor`}
      style={followCursorStyle}
    />
  );
};

export default CursorDot;