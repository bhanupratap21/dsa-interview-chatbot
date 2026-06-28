import { useRef, useState, useCallback, useEffect } from 'react';

const NEAR_BOTTOM_THRESHOLD = 100;

export function useSmartScroll(deps = []) {
  const containerRef = useRef(null);
  const isNearBottomRef = useRef(true);
  const [showScrollBtn, setShowScrollBtn] = useState(false);

  const isNearBottom = useCallback(() => {
    const el = containerRef.current;
    if (!el) return true;
    const distance = el.scrollHeight - el.scrollTop - el.clientHeight;
    return distance < NEAR_BOTTOM_THRESHOLD;
  }, []);

  const scrollToBottom = useCallback((behavior = 'auto') => {
    const el = containerRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior });
    isNearBottomRef.current = true;
    setShowScrollBtn(false);
  }, []);

  const handleScroll = useCallback(() => {
    const near = isNearBottom();
    isNearBottomRef.current = near;
    setShowScrollBtn(!near);
  }, [isNearBottom]);

  useEffect(() => {
    if (isNearBottomRef.current) {
      scrollToBottom('auto');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return {
    containerRef,
    showScrollBtn,
    scrollToBottom,
    handleScroll,
    isNearBottomRef,
  };
}
