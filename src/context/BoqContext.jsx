import React, { createContext, useContext, useEffect, useState } from "react";
import { trackSeoEvent } from "../seo/core/analytics.js";

const BoqContext = createContext(null);
const STORAGE_KEY = "pnp_boq_items_v1";

export function BoqProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [requestPrefill, setRequestPrefill] = useState({ text: "", ts: 0 });

  const requestProduct = (queryText = "") => {
    setRequestPrefill({ text: String(queryText || "").trim(), ts: Date.now() });
    setSearchOpen(false);
  };

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const addItem = (entry) => {
    const key = entry.key || entry.id || entry.static_id || entry.name;
    trackSeoEvent("add_to_boq", { itemKey: String(key), category: entry.category || "custom" });
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          key,
          name: entry.name,
          subtitle: entry.code || entry.domain || entry.category || "OEM Item",
          qty: 1,
        },
      ];
    });
  };

  const updateQty = (key, delta) => {
    setItems((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const removeItem = (key) => {
    trackSeoEvent("remove_from_boq", { itemKey: String(key) });
    setItems((prev) => prev.filter((i) => i.key !== key));
  };

  const clearBoq = () => setItems([]);

  const totalCount = items.reduce((sum, item) => sum + item.qty, 0);

  return (
    <BoqContext.Provider
      value={{
        items,
        totalCount,
        addItem,
        updateQty,
        removeItem,
        clearBoq,
        drawerOpen,
        setDrawerOpen,
        quickViewProduct,
        setQuickViewProduct,
        searchOpen,
        setSearchOpen,
        requestPrefill,
        requestProduct,
      }}
    >
      {children}
    </BoqContext.Provider>
  );
}

export function useBoq() {
  const ctx = useContext(BoqContext);
  if (!ctx) throw new Error("useBoq must be used inside BoqProvider");
  return ctx;
}
