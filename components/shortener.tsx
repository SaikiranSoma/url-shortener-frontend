"use client";
import { useEffect, useState } from "react";
import { ChartNoAxesColumnIncreasing } from "lucide-react";
import { ShortenerForm } from "./shortener-form";
import { CopyLink, LinkResult } from "./link-result";
import { Button } from "@/components/ui/button";
import { isLink, type ShortLink } from "@/lib/shortly";
const key = "shortly:recent:v1";
function readHistory(): ShortLink[] {
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(list) ? list.filter(isLink).slice(0, 5) : [];
  } catch {
    return [];
  }
}
export function Shortener() {
  const [history, setHistory] = useState<ShortLink[]>([]),
    [selected, select] = useState<ShortLink | null>(null),
    [version, reset] = useState(0);
  useEffect(() => {
    const sync = () => setHistory(readHistory());
    sync();
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  function save(next: ShortLink[]) {
    setHistory(next);
    try {
      if (next.length) localStorage.setItem(key, JSON.stringify(next));
      else localStorage.removeItem(key);
    } catch {
      /* Keep history available in this tab when storage is disabled. */
    }
  }
  function show(link: ShortLink) {
    select(link);
    requestAnimationFrame(() => document.getElementById("result")?.focus());
  }
  return (
    <>
      <ShortenerForm
        key={version}
        onCreated={(link) => {
          save(
            [
              link,
              ...history.filter((x) => x.shortUrl !== link.shortUrl),
            ].slice(0, 5),
          );
          show(link);
        }}
      />
      {selected && (
        <LinkResult
          key={selected.shortUrl}
          link={selected}
          reset={() => {
            select(null);
            reset(version + 1);
            requestAnimationFrame(() =>
              document.getElementById("url")?.focus(),
            );
          }}
        />
      )}
      {!!history.length && (
        <section className="panel result">
          <div className="history-heading">
            <h2 className="card-title">Recent links</h2>
            <Button variant="ghost" size="sm" onClick={() => save([])}>
              Clear history
            </Button>
          </div>
          {history.map((link) => (
            <div className="recent-row" key={link.shortUrl}>
              <div className="min-w-0">
                <a
                  className="recent-link"
                  href={link.shortUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {link.shortUrl}
                </a>
                <p className="muted truncate">{link.originalUrl}</p>
              </div>
              <div className="actions">
                <CopyLink url={link.shortUrl} />
                <Button variant="outline" size="sm" onClick={() => show(link)}>
                  <ChartNoAxesColumnIncreasing />
                  Stats
                </Button>
              </div>
            </div>
          ))}
        </section>
      )}
    </>
  );
}
