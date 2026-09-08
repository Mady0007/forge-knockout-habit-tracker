import { useEffect, useState } from "react";

const KEY = "atomic:theme"; // 'system' | 'light' | 'dark'

function apply(theme) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
}

export function useTheme() {
  const [theme, setThemeState] = useState(() => {
    try {
      return localStorage.getItem(KEY) || "system";
    } catch {
      return "system";
    }
  });

  useEffect(() => {
    apply(theme);
  }, [theme]);

  function setTheme(next) {
    setThemeState(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // ignore
    }
  }

  return [theme, setTheme];
}
