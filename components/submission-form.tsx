"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";

type SubmissionStatus = "idle" | "submitting" | "done" | "error";

const labelClass = "text-[10px] font-bold uppercase tracking-[.14em]";
const inputClass =
  "min-h-13 w-full border-0 border-b border-ink bg-transparent px-0 py-3 text-base text-ink placeholder:text-[#706d66] focus:border-purple focus:outline-none";

export default function SubmissionForm() {
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState(0);
  const submissionKeyRef = useRef("");
  const startedAtRef = useRef(0);
  const creatorNameId = useId();
  const handleId = useId();
  const emailId = useId();
  const titleId = useId();
  const descriptionId = useId();
  const colourId = useId();
  const artworkId = useId();
  const termsId = useId();

  const isSubmitting = status === "submitting";

  useEffect(() => {
    startedAtRef.current = Date.now();
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const details = new FormData(form);
    const artwork = details.get("artwork");

    if (!(artwork instanceof File)) {
      setStatus("error");
      setMessage("Choose an artwork file.");
      return;
    }
    if (artwork.size > 10 * 1024 * 1024) {
      setStatus("error");
      setMessage("Artwork must be smaller than 10 MB.");
      return;
    }

    if (!submissionKeyRef.current)
      submissionKeyRef.current = crypto.randomUUID();
    details.set("submissionKey", submissionKeyRef.current);
    details.set("startedAt", String(startedAtRef.current));

    setStatus("submitting");
    setMessage("");
    setProgress(0);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/submissions");
    xhr.responseType = "json";
    xhr.upload.onprogress = (progressEvent) => {
      if (!progressEvent.lengthComputable) return;
      setProgress(
        Math.round((progressEvent.loaded / progressEvent.total) * 100),
      );
    };
    xhr.onload = () => {
      const result = xhr.response as { id?: number; error?: string } | null;
      if (xhr.status >= 200 && xhr.status < 300 && result?.id) {
        form.reset();
        submissionKeyRef.current = "";
        startedAtRef.current = 0;
        setProgress(100);
        setStatus("done");
        return;
      }
      setStatus("error");
      setMessage(result?.error ?? "Submission failed. Please try again.");
    };
    xhr.onerror = () => {
      setStatus("error");
      setMessage("Submission failed. Check your connection and try again.");
    };
    xhr.onabort = () => {
      setStatus("error");
      setMessage("Submission was cancelled. Please try again.");
    };
    xhr.send(details);
  }

  if (status === "done") {
    return (
      <section
        className="bg-ink px-[8%] py-14 text-paper max-md:px-[7%] max-md:py-11"
        aria-live="polite"
      >
        <p className="mb-5 text-[10px] uppercase tracking-[.16em] text-[#d6c4ef]">
          VOL. 001 — THE BEGINNING.
        </p>
        <h2 className="font-display text-[clamp(54px,7vw,88px)] leading-[.86] tracking-[-.07em]">
          DESIGN
          <br />
          RECEIVED.
        </h2>
        <p className="mt-7 max-w-150 text-lg leading-relaxed">
          Thanks for putting your work out there. Your submission has reached
          GRAPHIC. We&apos;ll review it and contact you using the email address
          provided if we&apos;d like to take things further.
        </p>
      </section>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="grid gap-14 max-md:gap-12"
      aria-label="Submit your artwork"
    >
      <div hidden>
        <input name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <fieldset className="grid gap-7 border-0 p-0">
        <legend className="mb-7 flex w-full items-baseline justify-between border-b border-ink pb-4">
          <span className="font-display text-[28px] tracking-[-.04em]">
            01 / ABOUT YOU
          </span>
          <span className="text-[10px] uppercase tracking-[.14em] text-[#706d66]">
            Required
          </span>
        </legend>
        <div className="grid gap-7 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={creatorNameId} className={labelClass}>
              Creator name *
            </label>
            <input
              id={creatorNameId}
              name="creatorName"
              type="text"
              required
              minLength={2}
              maxLength={80}
              autoComplete="name"
              placeholder="Your name"
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={emailId} className={labelClass}>
              Email address *
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              required
              maxLength={254}
              autoComplete="email"
              placeholder="you@example.com"
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={handleId} className={labelClass}>
            Instagram or social handle
          </label>
          <input
            id={handleId}
            name="handle"
            type="text"
            maxLength={60}
            placeholder="@yourhandle"
            className={inputClass}
          />
        </div>
      </fieldset>

      <fieldset className="grid gap-7 border-0 p-0">
        <legend className="mb-7 flex w-full items-baseline justify-between border-b border-ink pb-4">
          <span className="font-display text-[28px] tracking-[-.04em]">
            02 / YOUR ARTWORK
          </span>
          <span className="text-[10px] uppercase tracking-[.14em] text-[#706d66]">
            One design
          </span>
        </legend>
        <div className="grid gap-7 sm:grid-cols-2">
          <div className="flex flex-col gap-2">
            <label htmlFor={titleId} className={labelClass}>
              Design title *
            </label>
            <input
              id={titleId}
              name="title"
              type="text"
              required
              minLength={2}
              maxLength={120}
              placeholder="Name your design"
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-2">
            <label htmlFor={colourId} className={labelClass}>
              Preferred garment colour
            </label>
            <input
              id={colourId}
              name="preferredGarmentColour"
              type="text"
              maxLength={80}
              placeholder="Black, off-white, etc."
              className={inputClass}
            />
          </div>
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={descriptionId} className={labelClass}>
            Short description
          </label>
          <textarea
            id={descriptionId}
            name="description"
            rows={4}
            maxLength={500}
            placeholder="Tell us about the idea, process or direction."
            className={`${inputClass} resize-y`}
          />
        </div>
        <div className="flex flex-col gap-3">
          <label htmlFor={artworkId} className={labelClass}>
            Artwork upload *
          </label>
          <div className="border border-dashed border-ink bg-[#ebe8df] px-5 py-8">
            <input
              id={artworkId}
              name="artwork"
              type="file"
              required
              accept=".webp,.jpg,.jpeg,.pdf,image/png,image/jpeg,application/pdf"
              className="w-full text-sm file:mr-4 file:border-0 file:bg-ink file:px-4 file:py-3 file:text-[10px] file:font-bold file:uppercase file:tracking-[.12em] file:text-paper"
            />
          </div>
          <span className="text-xs text-[#706d66]">
            PNG, JPG, JPEG or PDF. Maximum 10 MB.
          </span>
        </div>
      </fieldset>

      <fieldset className="grid gap-7 border-0 p-0">
        <legend className="mb-7 flex w-full items-baseline justify-between border-b border-ink pb-4">
          <span className="font-display text-[28px] tracking-[-.04em]">
            03 / THE IMPORTANT BIT
          </span>
        </legend>

        <label
          htmlFor={termsId}
          className="flex items-start gap-4 text-sm leading-relaxed"
        >
          <input
            id={termsId}
            name="termsConfirmed"
            type="checkbox"
            value="true"
            required
            className="mt-1 size-5 shrink-0 accent-purple"
          />
          <span>
            I confirm that I created this artwork or have permission to submit
            it, and I permit GRAPHIC. to view and review it for VOL. 001. I
            understand that submission does not guarantee selection.
          </span>
        </label>

        <div className="grid gap-3 border-l-4 border-purple bg-[#ebe8df] px-5 py-5 text-sm leading-relaxed">
          <p>
            <strong>You retain ownership.</strong> Submission permission is only
            for review.
          </p>
          <p>
            If selected, commercial usage, edits, creator credit and
            compensation will be discussed separately. GRAPHIC. will not
            commercially use the design without a separate agreement.
          </p>
        </div>
      </fieldset>

      <div className="flex flex-col items-start gap-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="group flex min-h-17 w-full items-center justify-between gap-6 bg-ink px-6 text-paper transition-colors hover:bg-purple disabled:cursor-wait disabled:opacity-60"
        >
          <span className="font-display text-[clamp(24px,3vw,38px)] leading-none tracking-[-.04em]">
            {isSubmitting ? `UPLOADING ${progress}%` : "SUBMIT YOUR ARTWORK"}
          </span>
          <span
            aria-hidden="true"
            className="text-2xl transition-transform group-hover:translate-x-1"
          >
            →
          </span>
        </button>
        <p
          role={status === "error" ? "alert" : "status"}
          aria-live="polite"
          className="min-h-5 text-sm"
        >
          {message}
        </p>
      </div>
    </form>
  );
}
