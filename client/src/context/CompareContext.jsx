import React, { createContext, useContext, useState } from 'react';
import { useToast } from './ToastContext';

const CompareContext = createContext();
const MAX_COMPARE = 3;

export function CompareProvider({ children }) {
  const { showToast } = useToast();
  const [compareItems, setCompareItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);

  function isCompared(packageId) {
    return compareItems.some((p) => Number(p.id) === Number(packageId));
  }

  function toggleCompare(pkg) {
    if (!pkg?.id) return;
    const exists = isCompared(pkg.id);

    if (exists) {
      setCompareItems((prev) => prev.filter((p) => Number(p.id) !== Number(pkg.id)));
      return;
    }

    if (compareItems.length >= MAX_COMPARE) {
      showToast('You can compare up to 3 trips at a time.', 'info');
      return;
    }

    setCompareItems((prev) => [...prev, pkg]);
    showToast(`Added "${pkg.title.slice(0, 26)}…" to compare.`, 'success');
  }

  function removeFromCompare(packageId) {
    setCompareItems((prev) => prev.filter((p) => Number(p.id) !== Number(packageId)));
  }

  function clearCompare() {
    setCompareItems([]);
    setIsModalOpen(false);
  }

  return (
    <CompareContext.Provider
      value={{
        compareItems,
        isModalOpen,
        setIsModalOpen,
        isCompared,
        toggleCompare,
        removeFromCompare,
        clearCompare,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  return useContext(CompareContext);
}
