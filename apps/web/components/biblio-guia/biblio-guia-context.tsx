"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from "react";

type BiblioGuiaContextValue = {
  isOpen: boolean;
  prefillPrompt: string | null;
  open: (prefill?: string) => void;
  close: () => void;
  toggle: () => void;
  consumePrefill: () => string | null;
};

const BiblioGuiaContext = createContext<BiblioGuiaContextValue | null>(null);

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
}

export function BiblioGuiaProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [prefillPrompt, setPrefillPrompt] = useState<string | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const open = useCallback((prefill?: string) => {
    if (document.activeElement instanceof HTMLElement) {
      previousFocusRef.current = document.activeElement;
    }
    if (prefill && prefill.trim()) {
      setPrefillPrompt(prefill.trim());
    }
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    requestAnimationFrame(() => {
      if (previousFocusRef.current && document.contains(previousFocusRef.current)) {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
    });
  }, []);

  const toggle = useCallback(() => {
    if (isOpen) {
      close();
    } else {
      open();
    }
  }, [close, isOpen, open]);

  const consumePrefill = useCallback(() => {
    const value = prefillPrompt;
    if (value !== null) {
      setPrefillPrompt(null);
    }
    return value;
  }, [prefillPrompt]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey) {
        if (event.key.toLowerCase() === "k") {
          if (!isOpen && isEditableElement(event.target)) return;
          event.preventDefault();
          toggle();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, toggle]);

  const value = useMemo(
    () => ({ isOpen, prefillPrompt, open, close, toggle, consumePrefill }),
    [close, consumePrefill, isOpen, open, prefillPrompt, toggle]
  );

  return <BiblioGuiaContext.Provider value={value}>{children}</BiblioGuiaContext.Provider>;
}

export function useBiblioGuia(): BiblioGuiaContextValue {
  const ctx = useContext(BiblioGuiaContext);
  if (!ctx) {
    throw new Error("useBiblioGuia debe utilizarse dentro de BiblioGuiaProvider.");
  }
  return ctx;
}
