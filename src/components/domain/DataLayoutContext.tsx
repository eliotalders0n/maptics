import { createContext, useContext, useState, useCallback, ReactNode } from "react";

interface DataLayoutContextType {
  activeDomain: "electoral" | "economic" | "political";
  setActiveDomain: (domain: "electoral" | "economic" | "political") => void;
  rightSidebar: ReactNode | null;
  setRightSidebar: (sidebar: ReactNode | null) => void;
}

const DataLayoutContext = createContext<DataLayoutContextType | null>(null);

export function DataLayoutProvider({ children }: { children: ReactNode }) {
  const [activeDomain, setActiveDomain] = useState<"electoral" | "economic" | "political">("electoral");
  const [rightSidebar, setRightSidebar] = useState<ReactNode | null>(null);

  const setActiveDomainCallback = useCallback((domain: "electoral" | "economic" | "political") => {
    setActiveDomain(domain);
  }, []);

  const setRightSidebarCallback = useCallback((sidebar: ReactNode | null) => {
    setRightSidebar(sidebar);
  }, []);

  return (
    <DataLayoutContext.Provider
      value={{
        activeDomain,
        setActiveDomain: setActiveDomainCallback,
        rightSidebar,
        setRightSidebar: setRightSidebarCallback,
      }}
    >
      {children}
    </DataLayoutContext.Provider>
  );
}

export function useDataLayout() {
  const context = useContext(DataLayoutContext);
  if (!context) {
    throw new Error("useDataLayout must be used within DataLayoutProvider");
  }
  return context;
}
