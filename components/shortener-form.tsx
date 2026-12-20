"use client";
import { useState, useRef, type FormEvent } from "react";
import {
  ArrowRight,
  ChevronDown,
  Clipboard,
  Link2,
  LoaderCircle,
  SlidersHorizontal,
  SquarePen,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FieldGroup,
  Field,
  FieldLabel,
  FieldError,
} from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
  InputGroupButton,
} from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import { ApiError, createLink, httpUrl, type ShortLink } from "@/lib/shortly";
export function ShortenerForm({
  onCreated,
}: {
  onCreated: (link: ShortLink) => void;
}) {
  const [url, setUrl] = useState(""),
    [alias, setAlias] = useState(""),
    [days, setDays] = useState("30"),
    [open, setOpen] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState<{ field: string; text: string } | null>(null);
  const lock = useRef(false),
    input = useRef<HTMLInputElement>(null);
  function fail(field: string, text: string) {
    setError({ field, text });
    if (field !== "form")
      requestAnimationFrame(() => document.getElementById(field)?.focus());
  }
  async function submit(e: FormEvent) {
    e.preventDefault();
    if (lock.current) return;
    setError(null);
    if (!httpUrl(url.trim()))
      return fail("url", "Enter a full URL starting with http:// or https://.");
    if (days && (!Number.isInteger(Number(days)) || +days < 1 || +days > 365)) {
      setOpen(true);
      return fail("days", "Enter a whole number between 1 and 365.");
    }
    lock.current = true;
    setBusy(true);
    try {
      onCreated(
        await createLink({
          originalUrl: url.trim(),
          ...(alias.trim() && { customAlias: alias.trim() }),
          ...(days && { expirationDays: +days }),
        }),
      );
    } catch (err) {
      const field =
        err instanceof ApiError && err.status === 409 ? "alias" : "form";
      if (field === "alias") setOpen(true);
      fail(
        field,
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.",
      );
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function paste() {
    try {
      const text = await navigator.clipboard.readText();
      if (!text.trim()) throw Error();
      setUrl(text.trim());
      setError(null);
      input.current?.focus();
    } catch {
      fail(
        "url",
        "Paste directly into the field using your keyboard or device menu.",
      );
    }
  }
  const message = (name: string) =>
    error?.field === name ? (
      <FieldError id={`${name}-error`}>{error.text}</FieldError>
    ) : null;
  return (
    <form
      className="panel"
      onSubmit={submit}
      noValidate
      onKeyDown={(e) => {
        if (
          e.key === "Enter" &&
          (e.nativeEvent.isComposing || e.nativeEvent.keyCode === 229)
        )
          e.preventDefault();
      }}
    >
      <fieldset disabled={busy}>
        <div className="form-main">
          <h2 className="card-title">
            <span className="title-icon">
              <SquarePen size={21} />
            </span>
            Create a short link
          </h2>
          <FieldGroup>
            <Field data-invalid={error?.field === "url" || undefined}>
              <FieldLabel htmlFor="url">Destination URL</FieldLabel>
              <InputGroup className="url-box">
                <InputGroupInput
                  id="url"
                  type="url"
                  autoComplete="url"
                  ref={input}
                  placeholder="Paste your long URL here..."
                  value={url}
                  onChange={(e) => {
                    setUrl(e.target.value);
                    setError(null);
                  }}
                  aria-invalid={error?.field === "url"}
                  aria-describedby={
                    error?.field === "url" ? "url-error" : undefined
                  }
                />
                <InputGroupAddon>
                  <Link2 size={19} />
                </InputGroupAddon>
                <InputGroupAddon align="inline-end">
                  <InputGroupButton
                    className="paste"
                    size="sm"
                    type="button"
                    onClick={paste}
                  >
                    <Clipboard />
                    Paste
                  </InputGroupButton>
                </InputGroupAddon>
              </InputGroup>
              {message("url")}
            </Field>
          </FieldGroup>
          <Button className="generate" type="submit" disabled={busy}>
            {busy ? <LoaderCircle className="animate-spin" /> : <Link2 />}
            {busy ? "Generating…" : "Generate Short URL"}
            {!busy && <ArrowRight />}
          </Button>
          {message("form")}
        </div>
        <div className="advanced">
          <button
            type="button"
            className="advanced-trigger"
            aria-controls="options"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
          >
            <SlidersHorizontal size={17} />
            Advanced options
            <ChevronDown className={open ? "turned" : ""} size={16} />
          </button>
          <div id="options" hidden={!open}>
            <FieldGroup className="options-grid">
              <Field data-invalid={error?.field === "alias" || undefined}>
                <FieldLabel htmlFor="alias">
                  Custom alias <small>Optional</small>
                </FieldLabel>
                <Input
                  id="alias"
                  placeholder="my-link"
                  value={alias}
                  aria-invalid={error?.field === "alias"}
                  aria-describedby={
                    error?.field === "alias" ? "alias-error" : undefined
                  }
                  onChange={(e) => {
                    setAlias(e.target.value);
                    setError(null);
                  }}
                />
                {message("alias")}
              </Field>
              <Field data-invalid={error?.field === "days" || undefined}>
                <FieldLabel htmlFor="days">
                  Expiration days <small>Optional</small>
                </FieldLabel>
                <Input
                  id="days"
                  type="number"
                  min={1}
                  max={365}
                  step={1}
                  placeholder="30"
                  value={days}
                  aria-invalid={error?.field === "days"}
                  aria-describedby={
                    error?.field === "days" ? "days-error" : undefined
                  }
                  onChange={(e) => {
                    setDays(e.target.value);
                    setError(null);
                  }}
                />
                {message("days")}
              </Field>
            </FieldGroup>
          </div>
        </div>
      </fieldset>
    </form>
  );
}
