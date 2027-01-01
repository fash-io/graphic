"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, DragEvent, FormEvent } from "react";
import { ArrowRight, CheckIcon, PlusIcon } from "@/components/icons";
import { CropMarks } from "@/components/crop-marks";
import { Stamp } from "@/components/stamp";
import {
  ACCEPTED_FILE_TYPES,
  FILE_ACCEPT_ATTR,
  GARMENT_COLOURS,
  MAX_FILE_BYTES,
  MAX_TEXT,
  formatBytes,
} from "@/lib/submission";

type Values = {
  name: string;
  email: string;
  social: string;
  title: string;
  colour: string;
  description: string;
};

type FieldKey = keyof Values | "artwork" | "consent";
type Errors = Partial<Record<FieldKey, string>>;

type Receipt = {
  reference: string;
  name: string;
  email: string;
  title: string;
  colour: string;
  fileName: string;
  receivedAt: string;
};

const INITIAL_VALUES: Values = {
  name: "",
  email: "",
  social: "",
  title: "",
  colour: "no-preference",
  description: "",
};

const FIELD_ORDER: FieldKey[] = [
  "name",
  "email",
  "social",
  "title",
  "colour",
  "description",
  "artwork",
  "consent",
];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const EXT_RE = /\.(png|jpe?g|pdf)$/i;

function validate(values: Values, file: File | null, consent: boolean): Errors {
  const errors: Errors = {};

  const name = values.name.trim();
  if (!name) errors.name = "Enter your name or studio handle.";
  else if (name.length < 2) errors.name = "That name is a little short.";
  else if (name.length > MAX_TEXT.name)
    errors.name = "Keep the name under 80 characters.";

  const email = values.email.trim();
  if (!email)
    errors.email =
      "Enter a valid email address so we can reply about VOL. 001.";
  else if (!EMAIL_RE.test(email) || email.length > MAX_TEXT.email)
    errors.email =
      "Enter a valid email address so we can reply about VOL. 001.";

  if (values.social.length > MAX_TEXT.social)
    errors.social = "Keep this under 100 characters.";

  const title = values.title.trim();
  if (!title) errors.title = "Add a title for this design.";
  else if (title.length > MAX_TEXT.title)
    errors.title = "Keep the title under 120 characters.";

  if (values.description.length > MAX_TEXT.description)
    errors.description = "Keep notes to 600 characters or fewer.";

  if (!file)
    errors.artwork = "Attach one artwork file (PNG, JPG, or PDF, up to 10 MB).";

  if (!consent)
    errors.consent = "Confirm ownership and review terms before submitting.";

  return errors;
}

function fileProblem(file: File): string | null {
  const typeOk = (ACCEPTED_FILE_TYPES as readonly string[]).includes(file.type);
  const extOk = EXT_RE.test(file.name);
  if (!typeOk && !extOk)
    return "Unsupported format. Upload a PNG, JPG, or PDF.";
  if (file.size === 0) return "That file looks empty.";
  if (file.size > MAX_FILE_BYTES)
    return "File is over 10 MB. Export a smaller PNG, JPG, or PDF, or link a preview in notes.";
  return null;
}

function colourLabel(value: string): string {
  return (
    GARMENT_COLOURS.find((c) => c.value === value)?.label ?? "No preference"
  );
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="field-error">
      {message}
    </p>
  );
}

export function SubmitForm() {
  const [values, setValues] = useState<Values>(INITIAL_VALUES);
  const [consent, setConsent] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [dragging, setDragging] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "uploading" | "filing">("idle");
  const [progress, setProgress] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const receiptHeadingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!file || !file.type.startsWith("image/")) {
      setPreviewUrl(null);
      return;
    }
    const url = URL.createObjectURL(file);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  useEffect(() => {
    if (receipt) receiptHeadingRef.current?.focus();
  }, [receipt]);

  function update(field: keyof Values, value: string) {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function validateOnBlur(field: FieldKey) {
    const current = validate(values, file, consent);
    setErrors((prev) => {
      const next = { ...prev };
      if (current[field]) next[field] = current[field];
      else delete next[field];
      return next;
    });
  }

  function clearError(field: FieldKey) {
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  }

  function takeFile(candidate: File | null) {
    if (!candidate || status !== "idle") return;
    const problem = fileProblem(candidate);
    if (problem) {
      setErrors((prev) => ({ ...prev, artwork: problem }));
      return;
    }
    setFile(candidate);
    clearError("artwork");
  }

  function onFileChange(event: ChangeEvent<HTMLInputElement>) {
    takeFile(event.target.files?.[0] ?? null);
    event.target.value = "";
  }

  function removeFile() {
    if (status !== "idle") return;
    setFile(null);
    fileInputRef.current?.focus();
  }

  function onDrop(event: DragEvent<HTMLLabelElement>) {
    event.preventDefault();
    setDragging(false);
    takeFile(event.dataTransfer.files?.[0] ?? null);
  }

  function uploadArtwork(candidate: File): Promise<string> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const form = new FormData();
      form.append("artwork", candidate);
      xhr.open("POST", "/api/uploads");
      xhr.responseType = "json";
      xhr.upload.addEventListener("progress", (event) => {
        if (event.lengthComputable) {
          setProgress(Math.round((event.loaded / event.total) * 100));
        }
      });
      xhr.addEventListener("load", () => {
        const data = xhr.response as {
          pathname?: string;
          error?: string;
        } | null;
        if (xhr.status >= 200 && xhr.status < 300 && data?.pathname) {
          resolve(data.pathname);
          return;
        }
        reject(
          new Error(data?.error ?? "The artwork didn't finish uploading."),
        );
      });
      xhr.addEventListener("error", () =>
        reject(new Error("The artwork didn't finish uploading.")),
      );
      xhr.addEventListener("abort", () =>
        reject(new Error("The artwork upload was cancelled.")),
      );
      xhr.send(form);
    });
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);

    const nextErrors = validate(values, file, consent);
    setErrors(nextErrors);
    const first = FIELD_ORDER.find((key) => nextErrors[key]);
    if (first) {
      if (first === "artwork") fileInputRef.current?.focus();
      else document.getElementById(first)?.focus();
      return;
    }
    if (!file || status !== "idle") return;

    setStatus("uploading");
    setProgress(0);
    try {
      let blobPathname = "";

      try {
        blobPathname = await uploadArtwork(file);
      } catch (error) {
        console.error("[v0] artwork upload failed:", error);
        throw new Error(
          "The artwork didn't finish uploading. Check it's a PNG, JPG or PDF under 10 MB and try again.",
        );
      }

      setStatus("filing");
      const response = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          social: values.social.trim(),
          title: values.title.trim(),
          colour: values.colour,
          description: values.description.trim(),
          consent: true,
          website,
          artwork: { pathname: blobPathname, fileName: file.name },
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        receipt?: Receipt;
        error?: string;
      } | null;

      if (!response.ok || !data?.receipt) {
        throw new Error(
          data?.error ??
            "Couldn't send your ticket right now. Your form details are still here—try again or email graphicsteestore@gmail.com.",
        );
      }

      setReceipt(data.receipt);
    } catch (error) {
      setFormError(
        error instanceof TypeError
          ? "Couldn't send your ticket right now. Your form details are still here—try again or email graphicsteestore@gmail.com."
          : error instanceof Error
            ? error.message
            : "Couldn't send your ticket right now. Your form details are still here—try again or email graphicsteestore@gmail.com.",
      );
    } finally {
      setStatus("idle");
      setProgress(0);
    }
  }

  function sendAnother() {
    setReceipt(null);
    setValues(INITIAL_VALUES);
    setConsent(false);
    setFile(null);
    setWebsite("");
    setErrors({});
    setFormError(null);
    requestAnimationFrame(() => {
      formRef.current?.querySelector<HTMLInputElement>("#name")?.focus();
    });
  }

  return (
    <div className="relative">
      <CropMarks />
      <div className="border-[1.5px] border-ink bg-surface">
        <div className="grid lg:grid-cols-12">
          <div className="min-w-0 p-6 sm:p-10 lg:col-span-8 lg:p-12">
            {receipt ? (
              <div role="status" aria-live="polite">
                <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-8">
                  <div>
                    <p className="tag text-muted">Ticket received — VOL. 001</p>
                    <h2
                      ref={receiptHeadingRef}
                      tabIndex={-1}
                      className="display mt-4 text-[clamp(2.9rem,6vw,5rem)] leading-[0.84] outline-none"
                    >
                      Ticket received — VOL. 001
                    </h2>
                    <p className="mt-5 max-w-[46ch] text-[1.0625rem] leading-[1.62]">
                      Reference #{receipt.reference} · {receipt.title} ·{" "}
                      {receipt.fileName}
                    </p>
                  </div>
                  <Stamp
                    top="Received"
                    bottom={receipt.reference}
                    tilt="5deg"
                    size="xl"
                  />
                </div>

                <dl className="mt-10 border-t-[1.5px] border-ink text-[0.9375rem]">
                  {[
                    { label: "Reference", value: receipt.reference },
                    {
                      label: "Received",
                      value: new Date(receipt.receivedAt).toLocaleDateString(
                        "en-GB",
                        {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        },
                      ),
                    },
                    { label: "Maker", value: receipt.name },
                    { label: "Email", value: receipt.email },
                    { label: "Design", value: receipt.title },
                    {
                      label: "Garment colour",
                      value: colourLabel(receipt.colour),
                    },
                    { label: "File", value: receipt.fileName },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="grid grid-cols-1 gap-y-1 border-b border-ink/25 py-3 min-[420px]:grid-cols-[7.5rem_minmax(0,1fr)] min-[420px]:gap-x-4 min-[420px]:gap-y-0 sm:grid-cols-[10rem_minmax(0,1fr)]"
                    >
                      <dt className="tag text-muted min-[420px]:pt-0.5">
                        {row.label}
                      </dt>
                      <dd
                        className={
                          row.label === "Reference"
                            ? "wrap-break-word whitespace-nowrap"
                            : "wrap-break-word"
                        }
                      >
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <p className="mt-6 max-w-[54ch] text-[0.9375rem] leading-relaxed">
                  We&apos;ve logged your submission for rolling review (target:
                  February 27). You keep ownership of your artwork— nothing is
                  printed, sold, or licensed without a separate written
                  agreement. We&apos;ll write to {receipt.email} if your work is
                  selected.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                  <button type="button" className="btn" onClick={sendAnother}>
                    Send another design
                    <PlusIcon className="btn-arrow h-[1.1rem] w-[1.1rem]" />
                  </button>
                  <Link
                    href="/about"
                    className="link inline-flex min-h-11 items-center text-[0.9375rem]"
                  >
                    Read the care label
                  </Link>
                  <a
                    href="mailto:graphicsteestore@gmail.com"
                    className="link inline-flex min-h-11 items-center text-[0.9375rem]"
                  >
                    graphicsteestore@gmail.com
                  </a>
                </div>
              </div>
            ) : (
              <form ref={formRef} onSubmit={handleSubmit} noValidate>
                <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
                  <h2 className="display text-[clamp(2rem,3.4vw,2.75rem)] leading-[0.88]">
                    Who made it?
                  </h2>
                  <p className="tag text-muted">
                    <span aria-hidden="true">*</span> Required
                  </p>
                </div>

                <div className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="field-label">
                      <span>
                        Creator name <span aria-hidden="true">*</span>
                      </span>
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      maxLength={MAX_TEXT.name}
                      required
                      placeholder="The name you want credited"
                      className="field-input"
                      value={values.name}
                      onChange={(event) => update("name", event.target.value)}
                      onBlur={() => validateOnBlur("name")}
                      aria-label="Creator name (required)"
                      aria-invalid={errors.name ? "true" : undefined}
                      aria-errormessage={errors.name ? "name-error" : undefined}
                      aria-describedby={errors.name ? "name-error" : undefined}
                    />
                    <FieldError id="name-error" message={errors.name} />
                  </div>

                  <div>
                    <label htmlFor="email" className="field-label">
                      <span>
                        Email <span aria-hidden="true">*</span>
                      </span>
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      maxLength={MAX_TEXT.email}
                      required
                      placeholder="you@example.com"
                      className="field-input"
                      value={values.email}
                      onChange={(event) => update("email", event.target.value)}
                      onBlur={() => validateOnBlur("email")}
                      aria-label="Email address (required)"
                      aria-invalid={errors.email ? "true" : undefined}
                      aria-errormessage={
                        errors.email ? "email-error" : undefined
                      }
                      aria-describedby={
                        errors.email ? "email-error" : undefined
                      }
                    />
                    <FieldError id="email-error" message={errors.email} />
                  </div>

                  <div className="sm:col-span-2 sm:max-w-[24rem]">
                    <label htmlFor="social" className="field-label">
                      <span>Instagram or website</span>
                      <span className="field-optional">Optional</span>
                    </label>
                    <input
                      id="social"
                      name="social"
                      type="text"
                      autoComplete="url"
                      maxLength={MAX_TEXT.social}
                      placeholder="@handle or yoursite.com"
                      className="field-input"
                      value={values.social}
                      onChange={(event) => update("social", event.target.value)}
                      onBlur={() => validateOnBlur("social")}
                      aria-label="Instagram or website (optional)"
                      aria-invalid={errors.social ? "true" : undefined}
                      aria-errormessage={
                        errors.social ? "social-error" : undefined
                      }
                      aria-describedby={
                        errors.social ? "social-error" : undefined
                      }
                    />
                    <FieldError id="social-error" message={errors.social} />
                  </div>
                </div>

                <div className="mt-12 border-t border-ink/30 pt-9">
                  <h2 className="display text-[clamp(2rem,3.4vw,2.75rem)] leading-[0.88]">
                    The artwork.
                  </h2>

                  <div className="mt-6 grid gap-x-8 gap-y-7 sm:grid-cols-2">
                    <div>
                      <label htmlFor="title" className="field-label">
                        <span>
                          Design title <span aria-hidden="true">*</span>
                        </span>
                      </label>
                      <input
                        id="title"
                        name="title"
                        type="text"
                        maxLength={MAX_TEXT.title}
                        required
                        placeholder="Working titles are fine"
                        className="field-input"
                        value={values.title}
                        onChange={(event) =>
                          update("title", event.target.value)
                        }
                        onBlur={() => validateOnBlur("title")}
                        aria-label="Design title (required)"
                        aria-invalid={errors.title ? "true" : undefined}
                        aria-errormessage={
                          errors.title ? "title-error" : undefined
                        }
                        aria-describedby={
                          errors.title ? "title-error" : undefined
                        }
                      />
                      <FieldError id="title-error" message={errors.title} />
                    </div>

                    <fieldset
                      aria-describedby="colour-hint"
                      className="min-w-0"
                    >
                      <legend className="field-label w-full">
                        <span>Preferred garment colour</span>
                        <span className="field-optional">One</span>
                      </legend>
                      <div className="mt-2.5 grid grid-cols-2 gap-2">
                        {GARMENT_COLOURS.map((colour) => (
                          <label key={colour.value} className="swatch-option">
                            <input
                              type="radio"
                              name="colour"
                              value={colour.value}
                              checked={values.colour === colour.value}
                              onChange={() => update("colour", colour.value)}
                              onClick={() => {
                                if (values.colour === colour.value) {
                                  update("colour", "no-preference");
                                }
                              }}
                              className="sr-only"
                            />
                            <span
                              className="swatch-chip"
                              aria-hidden="true"
                              style={{ backgroundColor: colour.chip }}
                            />
                            <span className="swatch-name">{colour.label}</span>
                            <span className="swatch-mark" aria-hidden="true">
                              <CheckIcon className="h-[0.7rem] w-[0.7rem]" />
                            </span>
                          </label>
                        ))}
                      </div>
                      <p
                        id="colour-hint"
                        className="mt-2.5 text-[0.8125rem] leading-relaxed text-muted"
                      >
                        Leave this unselected if you have no colour preference.
                        Add a custom hex/swatch or colour note in Anything we
                        should know?
                      </p>
                    </fieldset>

                    <div className="sm:col-span-2">
                      <label htmlFor="description" className="field-label">
                        <span>Anything we should know?</span>
                        <span className="field-optional">Optional</span>
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        rows={3}
                        maxLength={MAX_TEXT.description}
                        placeholder="How it should be printed, what it means, where it came from."
                        className="field-input"
                        value={values.description}
                        onChange={(event) =>
                          update("description", event.target.value)
                        }
                        onBlur={() => validateOnBlur("description")}
                        aria-label="Anything we should know? Up to 600 characters (optional)"
                        aria-invalid={errors.description ? "true" : undefined}
                        aria-errormessage={
                          errors.description ? "description-error" : undefined
                        }
                        aria-describedby={
                          errors.description
                            ? "description-error description-count"
                            : "description-count"
                        }
                      />
                      <div className="flex items-start justify-between gap-4">
                        <FieldError
                          id="description-error"
                          message={errors.description}
                        />
                        <p
                          id="description-count"
                          className="caption ml-auto mt-0.5 shrink-0 tabular-nums"
                        >
                          {values.description.length}/{MAX_TEXT.description}
                        </p>
                      </div>
                    </div>

                    <div className="sm:col-span-2">
                      <p className="field-label" id="artwork-label">
                        <span>
                          Artwork file <span aria-hidden="true">*</span>
                        </span>
                        <span className="field-optional">
                          PNG, JPG or PDF — 10 MB max
                        </span>
                      </p>
                      <div className="dropzone-wrap mt-2.5">
                        <label
                          htmlFor="artwork"
                          className={[
                            "dropzone",
                            dragging ? "is-dragging" : "",
                            errors.artwork ? "is-invalid" : "",
                          ]
                            .filter(Boolean)
                            .join(" ")}
                          onDragOver={(event) => {
                            event.preventDefault();
                            setDragging(true);
                          }}
                          onDragLeave={() => setDragging(false)}
                          onDrop={onDrop}
                        >
                          {file ? (
                            <>
                              {previewUrl ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={previewUrl}
                                  alt={`Preview of ${file.name}`}
                                  className="dropzone-thumb"
                                />
                              ) : (
                                <span
                                  className="dropzone-file-badge"
                                  aria-hidden="true"
                                >
                                  PDF
                                </span>
                              )}
                              <span
                                aria-live="polite"
                                className="max-w-full break-all text-[0.9375rem] font-medium"
                              >
                                {file.name}
                              </span>
                              <span aria-live="polite" className="caption">
                                {formatBytes(file.size)} — click or drop to
                                replace
                              </span>
                            </>
                          ) : (
                            <>
                              <span
                                className="inline-flex h-12 w-12 items-center justify-center border-[1.5px] border-ink text-blue"
                                aria-hidden="true"
                              >
                                <PlusIcon className="h-[1.3rem] w-[1.3rem]" />
                              </span>
                              <span className="display text-[1.6rem] leading-none">
                                Drop your artwork here
                              </span>
                              <span className="caption">
                                or click to choose a file from your device
                              </span>
                            </>
                          )}
                          <input
                            ref={fileInputRef}
                            id="artwork"
                            name="artwork"
                            type="file"
                            accept={FILE_ACCEPT_ATTR}
                            className="sr-only"
                            onChange={onFileChange}
                            aria-label="Artwork file — PNG, JPG, or PDF, up to 10 MB (required)"
                            aria-invalid={errors.artwork ? "true" : undefined}
                            aria-errormessage={
                              errors.artwork ? "artwork-error" : undefined
                            }
                            aria-describedby={
                              errors.artwork ? "artwork-error" : undefined
                            }
                          />
                        </label>
                        {file ? (
                          <button
                            type="button"
                            onClick={removeFile}
                            disabled={status !== "idle"}
                            className="link absolute right-3 top-3 inline-flex min-h-11 items-center bg-surface px-2 text-[0.8125rem] disabled:opacity-50"
                          >
                            Remove file
                          </button>
                        ) : null}
                      </div>
                      <FieldError id="artwork-error" message={errors.artwork} />
                    </div>
                  </div>
                </div>

                <div className="mt-12 border-t border-ink/30 pt-9">
                  <h2 className="display text-[clamp(2rem,3.4vw,2.75rem)] leading-[0.88]">
                    Before it goes.
                  </h2>

                  <label className="mt-6 flex cursor-pointer items-start gap-3.5">
                    <input
                      id="consent"
                      name="consent"
                      type="checkbox"
                      className="consent-input"
                      checked={consent}
                      required
                      aria-label="I confirm this is my original artwork and understand nothing is printed, sold, or licensed without a separate written agreement."
                      onChange={(event) => {
                        setConsent(event.target.checked);
                        clearError("consent");
                      }}
                      aria-invalid={errors.consent ? "true" : undefined}
                      aria-errormessage={
                        errors.consent ? "consent-error" : undefined
                      }
                      aria-describedby={
                        errors.consent
                          ? "consent-error consent-note consent-terms"
                          : "consent-note consent-terms"
                      }
                    />
                    <span className="consent-box" aria-hidden="true">
                      <CheckIcon />
                    </span>
                    <span className="max-w-[58ch] text-[0.9375rem] leading-[1.6]">
                      I confirm this is my original artwork and understand
                      nothing is printed, sold, or licensed without a separate
                      written agreement.
                    </span>
                  </label>
                  <FieldError id="consent-error" message={errors.consent} />
                  <p
                    id="consent-note"
                    className="mt-4 max-w-[58ch] text-[0.8125rem] leading-relaxed text-muted"
                  >
                    You keep ownership. This permission is only for review;
                    anything commercial is agreed separately, in writing.
                  </p>
                  <p
                    id="consent-terms"
                    className="mt-2 text-[0.8125rem] leading-relaxed text-muted"
                  >
                    Required. Read the{" "}
                    <Link href="/terms" className="link text-ink">
                      Terms
                    </Link>{" "}
                    and{" "}
                    <Link href="/privacy" className="link text-ink">
                      Privacy
                    </Link>{" "}
                    before sending.
                  </p>
                </div>

                <div className="honeypot" aria-hidden="true">
                  <label htmlFor="website">Website</label>
                  <input
                    id="website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                  />
                </div>

                {formError ? (
                  <p role="alert" className="form-alert mt-8">
                    {formError}
                  </p>
                ) : null}

                <div className="mt-9 flex flex-col gap-x-8 gap-y-4 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    className="btn w-full sm:w-auto sm:min-w-[16rem]"
                    disabled={status !== "idle"}
                    aria-busy={status !== "idle"}
                  >
                    {status === "uploading"
                      ? progress > 0
                        ? `Uploading — ${progress}%`
                        : "Uploading…"
                      : status === "filing"
                        ? "Filing ticket…"
                        : "Send the artwork"}
                    {status === "idle" ? (
                      <ArrowRight className="btn-arrow h-[1.2rem] w-[1.2rem]" />
                    ) : null}
                  </button>
                  <p className="max-w-[32ch] text-[0.8125rem] leading-relaxed text-muted">
                    Your receipt appears on this page when the ticket goes
                    through.
                  </p>
                </div>
              </form>
            )}
          </div>

          <aside className="min-w-0 border-t-[1.5px] border-dashed border-ink lg:col-span-4 lg:border-l-[1.5px] lg:border-t-0">
            <div className="p-6 sm:p-8 lg:sticky lg:top-24 lg:p-9">
              <p className="tag text-muted">Ticket stub — keep</p>
              <Stamp
                top="One design"
                bottom="per ticket"
                tilt="4deg"
                size="sm"
                className="mt-5"
              />

              <h3 className="display mt-8 text-[1.6rem] leading-none">
                What you need
              </h3>
              <ul className="mt-4 flex flex-col gap-2.5 text-[0.9375rem] leading-[1.55]">
                {[
                  "Your artwork: PNG, JPG or PDF, 10 MB max",
                  "A title for the piece",
                  "A colour you'd like to see it on",
                  "A way to reach you",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-[0.45rem] h-[0.55rem] w-[0.55rem] shrink-0 border-[1.5px] border-ink"
                    />
                    {item}
                  </li>
                ))}
              </ul>

              <h3 className="display mt-8 text-[1.6rem] leading-none">
                What happens next
              </h3>
              <p className="mt-3 max-w-[34ch] text-[0.9375rem] leading-[1.6]">
                Your ticket lands in the pile for VOL. 001 and is reviewed with
                the others. If your work is selected, we reply to the email you
                gave us.
              </p>
              <p className="mt-3 max-w-[34ch] text-[0.9375rem] leading-[1.6]">
                Sending more than one idea? Fill in a fresh ticket for each
                design.
              </p>

              <div className="mt-8 border-t border-ink/30 pt-4">
                <p className="caption max-w-[32ch]">
                  You keep ownership of your artwork.{" "}
                  <Link href="/about" className="link text-ink">
                    Read the care label
                  </Link>
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
