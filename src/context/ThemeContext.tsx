import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";

type ThemeContextValue = {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
};

type ViewTransition = {
  finished: Promise<void>;
};

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => ViewTransition;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

const CSS_TRANSITION_MS = 550;
let viewTransitionCount = 0;

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";

  const stored = localStorage.getItem("theme");
  if (stored === "light" || stored === "dark") return stored;

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function writeThemeAttribute(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  document.documentElement.style.colorScheme = theme;
  localStorage.setItem("theme", theme);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    writeThemeAttribute(theme);
  }, [theme]);

  const applyTheme = useCallback((next: Theme) => {
    const root = document.documentElement;
    const update = () => {
      // Render React changes, including theme-specific logos, before the new snapshot.
      flushSync(() => {
        setThemeState(next);
      });
      writeThemeAttribute(next);
    };

    if (root.getAttribute("data-theme") === next) {
      update();
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      update();
      return;
    }

    const doc = document as ViewTransitionDocument;
    if (typeof doc.startViewTransition === "function") {
      root.classList.add("theme-view-transition");
      viewTransitionCount += 1;
      const transition = doc.startViewTransition(update);
      const clear = () => {
        viewTransitionCount -= 1;
        if (viewTransitionCount <= 0) {
          viewTransitionCount = 0;
          root.classList.remove("theme-view-transition");
        }
      };
      transition.finished.then(clear, clear);
      return;
    }

    // Browsers without view transitions still ease colors, borders, and shadows.
    root.classList.add("theme-css-transition");
    update();
    window.setTimeout(() => {
      root.classList.remove("theme-css-transition");
    }, CSS_TRANSITION_MS + 50);
  }, []);

  const setTheme = useCallback(
    (next: Theme) => {
      applyTheme(next);
    },
    [applyTheme],
  );

  const toggleTheme = useCallback(() => {
    const current = document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light";
    applyTheme(current === "light" ? "dark" : "light");
  }, [applyTheme]);

  const value = useMemo(
    () => ({ theme, setTheme, toggleTheme }),
    [theme, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return context;
}
