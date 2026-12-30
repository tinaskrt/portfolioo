"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { fetchPortfolioSnapshot } from "@/lib/firebase/services";
import { EMPTY_PLACEHOLDER_SNAPSHOT } from "@/lib/default-content";
import type { PortfolioSnapshot, PortfolioTab } from "@/types/portfolio";

interface PortfolioContextValue {
  data: PortfolioSnapshot;
  loading: boolean;
  refresh: () => Promise<void>;
  activePortfolioTab: PortfolioTab;
  setActivePortfolioTab: (tab: PortfolioTab) => void;
  cvModalOpen: boolean;
  setCvModalOpen: (open: boolean) => void;
}

const PortfolioContext = createContext<PortfolioContextValue>({
  data: EMPTY_PLACEHOLDER_SNAPSHOT,
  loading: true,
  refresh: async () => {},
  activePortfolioTab: "projects",
  setActivePortfolioTab: () => {},
  cvModalOpen: false,
  setCvModalOpen: () => {},
});

export function usePortfolio() {
  return useContext(PortfolioContext);
}

export function PortfolioProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PortfolioSnapshot>(EMPTY_PLACEHOLDER_SNAPSHOT);
  const [loading, setLoading] = useState(true);
  const [activePortfolioTab, setActivePortfolioTab] = useState<PortfolioTab>("projects");
  const [cvModalOpen, setCvModalOpen] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      const snapshot = await fetchPortfolioSnapshot();
      setData(snapshot);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        loading,
        refresh,
        activePortfolioTab,
        setActivePortfolioTab,
        cvModalOpen,
        setCvModalOpen,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}
