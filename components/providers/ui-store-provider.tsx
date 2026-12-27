"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  type ReactNode,
} from "react";

const SIDEBAR_STORAGE_KEY = "mrbooker:ui:sidebar-collapsed";

interface UIState {
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
}

type UIAction =
  | { type: "TOGGLE_SIDEBAR" }
  | { type: "SET_SIDEBAR_COLLAPSED"; value: boolean }
  | { type: "SET_MOBILE_MENU"; value: boolean };

function uiReducer(state: UIState, action: UIAction): UIState {
  switch (action.type) {
    case "TOGGLE_SIDEBAR":
      return { ...state, sidebarCollapsed: !state.sidebarCollapsed };
    case "SET_SIDEBAR_COLLAPSED":
      return { ...state, sidebarCollapsed: action.value };
    case "SET_MOBILE_MENU":
      return { ...state, mobileMenuOpen: action.value };
  }
}

export interface UIStoreContextValue {
  sidebarCollapsed: boolean;
  mobileMenuOpen: boolean;
  toggleSidebar: () => void;
  setMobileMenuOpen: (open: boolean) => void;
}

const UIStoreContext = createContext<UIStoreContextValue | null>(null);

interface UIStoreProviderProps {
  children: ReactNode;
}

export function UIStoreProvider({ children }: UIStoreProviderProps) {
  const [state, dispatch] = useReducer(uiReducer, {
    sidebarCollapsed: false,
    mobileMenuOpen: false,
  });

  // Hydrate persisted sidebar preference after mount to keep SSR markup deterministic.
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
      if (stored === "true") {
        dispatch({ type: "SET_SIDEBAR_COLLAPSED", value: true });
      }
    } catch {
      // Ignore storage access errors in restricted browsers.
    }
  }, []);

  const toggleSidebar = useCallback(() => {
    dispatch({ type: "TOGGLE_SIDEBAR" });
    try {
      window.localStorage.setItem(
        SIDEBAR_STORAGE_KEY,
        String(!state.sidebarCollapsed)
      );
    } catch {
      // Ignore storage write errors.
    }
  }, [state.sidebarCollapsed]);

  const setMobileMenuOpen = useCallback((value: boolean) => {
    dispatch({ type: "SET_MOBILE_MENU", value });
  }, []);

  const value = useMemo<UIStoreContextValue>(
    () => ({
      sidebarCollapsed: state.sidebarCollapsed,
      mobileMenuOpen: state.mobileMenuOpen,
      toggleSidebar,
      setMobileMenuOpen,
    }),
    [setMobileMenuOpen, state.mobileMenuOpen, state.sidebarCollapsed, toggleSidebar]
  );

  return (
    <UIStoreContext.Provider value={value}>{children}</UIStoreContext.Provider>
  );
}

export function useUIStore(): UIStoreContextValue {
  const ctx = useContext(UIStoreContext);
  if (!ctx) {
    throw new Error("useUIStore must be used inside <UIStoreProvider>");
  }
  return ctx;
}
