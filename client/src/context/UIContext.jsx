import React, { createContext, useContext, useState, useCallback, useMemo } from 'react';

const UIContext = createContext({
  hasOverlayOpen: false,
  registerOverlay: () => () => {},
});

export function UIProvider({ children }) {
  const [overlayCount, setOverlayCount] = useState(0);

  const registerOverlay = useCallback(() => {
    setOverlayCount((c) => c + 1);
    let released = false;
    return () => {
      if (!released) {
        released = true;
        setOverlayCount((c) => Math.max(0, c - 1));
      }
    };
  }, []);

  const value = useMemo(
    () => ({
      hasOverlayOpen: overlayCount > 0,
      registerOverlay,
    }),
    [overlayCount, registerOverlay]
  );

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}

export function useUI() {
  return useContext(UIContext);
}
