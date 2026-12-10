"use client";

import { useId, useState, type FormEvent } from "react";

type SubmissionStatus = "idle" | "submitting" | "done" | "error";

const labelClass = "text-[11px] tracking-widest text-paper";
const inputClass =
  "border border-paper bg-transparent px-3 py-2 text-sm text-paper";

export default function SubmissionForm() {
  const [status, setStatus] = useState<SubmissionStatus>("idle");
  const [message, setMessage] = useState("");
  const creatorNameId = useId();
  const handleId = useId();
  const emailId = useId();
  const titleId = useId();
  const descriptionId = useId();

  const isSubmitting = status === "submitting";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const details = new FormData(form);
    setStatus("submitting");
    setMessage("");

    const response = await fetch("/api/submissions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        creatorName: details.get("creatorName"),
        handle: details.get("handle"),
        email: details.get("email"),
        title: details.get("title"),
        description: details.get("description"),
      }),
    });
    const result: { id?: number; error?: string } = await response
      .json()
      .catch(() => ({}));

    if (!response.ok || !result.id) {
      setStatus("error");
      setMessage(result.error ?? "Check the highlighted fields and try again.");
      return;
    }

    form.reset();
    setStatus("done");
    setMessage(
      `Got it. Submission #${result.id} is in. We will be in touch if it makes the wall.`,
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4"
      aria-label="Submit your artwork"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <label htmlFor={creatorNameId} className={labelClass}>
            Your name
          </label>
          <input
            id={creatorNameId}
            name="creatorName"
            type="text"
            required
            maxLength={80}
            autoComplete="name"
            className={inputClass}
          />
        </div>
        <div className="flex flex-col gap-2">
          <label htmlFor={handleId} className={labelClass}>
            Social handle
          </label>
          <input
            id={handleId}
            name="handle"
            type="text"
            required
            maxLength={60}
            className={inputClass}
          />
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={emailId} className={labelClass}>
          Email
        </label>
        <input
          id={emailId}
          name="email"
          type="email"
          required
          maxLength={254}
          autoComplete="email"
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={titleId} className={labelClass}>
          Artwork title
        </label>
        <input
          id={titleId}
          name="title"
          type="text"
          required
          maxLength={120}
          className={inputClass}
        />
      </div>
      <div className="flex flex-col gap-2">
        <label htmlFor={descriptionId} className={labelClass}>
          Short description
        </label>
        <textarea
          id={descriptionId}
          name="description"
          required
          rows={3}
          maxLength={500}
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="flex w-max items-center gap-4 bg-purple px-4 py-3 text-[12px] tracking-widest text-paper transition-colors hover:bg-ink disabled:opacity-60"
      >
        <span>{isSubmitting ? "Sending" : "Submit your art"}</span>
        <span aria-hidden="true">&rarr;</span>
      </button>

      <p
        role={status === "error" ? "alert" : "status"}
        aria-live="polite"
        className="min-h-5 text-sm text-paper"
      >
        {message}
      </p>
    </form>
  );
}
