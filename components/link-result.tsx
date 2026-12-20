"use client";
import { useState } from "react";
import useSWR from "swr";
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { getStats, type ShortLink } from "@/lib/shortly";
const date = (seconds: number) =>
  new Date(seconds * 1000).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
export function CopyLink({ url }: { url: string }) {
  const [msg, setMsg] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setMsg("Copied!");
    } catch {
      setMsg("Select the link to copy it manually.");
    }
    setTimeout(() => setMsg(""), 2500);
  }
  return (
    <Button
      variant="outline"
      size="sm"
      type="button"
      onClick={copy}
      aria-live="polite"
    >
      {msg === "Copied!" ? <Check /> : <Copy />}
      {msg || "Copy URL"}
    </Button>
  );
}
export function LinkResult({
  link,
  reset,
}: {
  link: ShortLink;
  reset: () => void;
}) {
  const { data, error, isValidating, mutate } = useSWR(
    ["link-stats", link.shortCode],
    ([, code]) => getStats(code),
    {
      revalidateOnFocus: true,
      focusThrottleInterval: 0,
      shouldRetryOnError: false,
    },
  );
  return (
    <section
      className="panel result"
      aria-label="Short link details"
      tabIndex={-1}
      id="result"
    >
      <h2 className="card-title">
        <CheckCircle2 className="success" />
        Your short link is ready!
      </h2>
      <a
        className="result-link"
        href={link.shortUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        {link.shortUrl}
      </a>
      <p className="muted break-all">Original: {link.originalUrl}</p>
      <p className="muted">Expires {date(link.expiresAt)}</p>
      <div className="actions">
        <CopyLink url={link.shortUrl} />
        <a
          className={buttonVariants({ variant: "outline", size: "sm" })}
          href={link.shortUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <ExternalLink />
          Open link
        </a>
      </div>
      <div className="stats-heading">
        <h3>Link statistics</h3>
        <Button
          variant="ghost"
          size="sm"
          disabled={isValidating}
          onClick={() => void mutate()}
        >
          <RefreshCw className={isValidating ? "animate-spin" : ""} /> Refresh
          statistics
        </Button>
      </div>
      {error && (
        <p role="alert" className="text-destructive">
          {error.message}
        </p>
      )}
      {!data && !error && <p role="status">Loading statistics…</p>}
      {data && (
        <dl className="stats-grid">
          {[
            ["Total clicks", data.clickCount],
            ["Created", date(data.createdAt)],
            ["Expires", date(data.expiresAt)],
            [
              "Status",
              data.expiresAt * 1000 <= Date.now() ? "Expired" : "Active",
            ],
          ].map(([label, value]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <Button variant="outline" onClick={reset}>
        Shorten another URL
      </Button>
    </section>
  );
}
