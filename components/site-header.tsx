"use client";
import { useEffect, useState } from "react";
import { Link2, Sun, Moon } from "lucide-react";
export function SiteHeader() {
  const [dark, setDark] = useState(false);
  function theme(value: boolean) {
    setDark(value);
    document.documentElement.classList.toggle("dark", value);
    document.documentElement.classList.toggle("light", !value);
  }
  useEffect(() => {
    theme(window.matchMedia("(prefers-color-scheme: dark)").matches);
  }, []);
  return (
    <header className="site-header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-icon">
            <Link2 size={25} strokeWidth={2.5} />
          </span>
          Shortly
        </div>
        <button
          type="button"
          className="theme-toggle"
          onClick={() => theme(!dark)}
          aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
          title={dark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {dark ? <Moon size={18} /> : <Sun size={18} />}
        </button>
      </div>
    </header>
  );
}
