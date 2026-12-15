"use client";

import { MoonIcon, SunIcon } from "lucide-react";
import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";

function setDarkMode(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
}

function subscribe(onChange: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === "theme" || event.key === null) {
      setDarkMode(
        event.newValue === "dark" ||
          (event.newValue !== "light" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches),
      );
      onChange();
    }
  }

  window.addEventListener("theme-change", onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    window.removeEventListener("theme-change", onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains("dark"),
    () => false,
  );

  function toggleTheme() {
    const nextDark = !document.documentElement.classList.contains("dark");
    setDarkMode(nextDark);
    window.dispatchEvent(new Event("theme-change"));
    try {
      localStorage.setItem("theme", nextDark ? "dark" : "light");
    } catch (error) {
      console.warn("Unable to save the theme:", error);
    }
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Toggle dark mode"
      aria-pressed={dark}
      onClick={toggleTheme}
    >
      <SunIcon className="hidden dark:block" />
      <MoonIcon className="dark:hidden" />
    </Button>
  );
}
