"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

export type AppearanceTheme = "dark" | "light" | "system";

type ThemeContextValue = {
  theme: AppearanceTheme;
  setTheme: (theme: AppearanceTheme) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  initialTheme,
  children,
}: {
  initialTheme: AppearanceTheme;
  children: ReactNode;
}) {
  const [theme, setTheme] = useState(initialTheme);

  return (
    <ThemeContext.Provider value={{ theme, setTheme }}>
      <div
        data-theme={theme}
        className="min-h-dvh bg-[var(--background)] text-[var(--text-primary)] transition-colors duration-200 motion-reduce:transition-none"
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error("useTheme must be used within ThemeProvider");
  return value;
}
