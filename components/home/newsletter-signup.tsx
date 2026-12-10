"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";
import { track } from "@vercel/analytics/react";

export default function NewsletterSignup() {
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "done" | "error">("idle");
  const consentId = useId();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const details = new FormData(form);
    const email = details.get("email");
    const consented = details.get("consented") === "on";
    setMessage("");

    let response: Response;
    try {
      response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, consented }),
      });
    } catch {
      setStatus("error");
      setMessage("Newsletter signup is temporarily unavailable.");
      return;
    }

    if (!response.ok) {
      setStatus("error");
      setMessage("Newsletter signup is temporarily unavailable.");
      return;
    }

    form.reset();
    setStatus("done");
    setMessage("You are on the list.");
    track("newsletter_signup", { source: "homepage" });
  }

  return (
    <section
      className="grid min-h-82.5 grid-cols-[1.15fr_.85fr] items-center gap-12.5 border-b border-ink bg-paper px-[7.5%] py-14.5 max-md:min-h-107.5 max-md:grid-cols-1 max-md:gap-8 max-md:px-[7%] max-md:py-13"
      aria-labelledby="newsletter-title"
    >
      <div>
        <p className="mb-5.5 text-[10px] font-bold uppercase tracking-[0.16em]">
          IN YOUR INBOX, OCCASIONALLY
        </p>
        <h2
          id="newsletter-title"
          className="font-display text-[clamp(48px,5.5vw,80px)] font-normal leading-[.9] tracking-[-.06em] max-md:text-[clamp(44px,12vw,58px)]"
        >
          Get the good stuff.
          <br />
          Not spam.
        </h2>
      </div>
      <form onSubmit={handleSubmit}>
        <label
          htmlFor="newsletter-email"
          className="mb-2.5 block text-[9px] uppercase tracking-[.12em]"
        >
          Email address
        </label>
        <div className="grid grid-cols-[1fr_54px] border-b-2 border-ink">
          <input
            id="newsletter-email"
            name="email"
            type="email"
            placeholder="you@example.com"
            required
            className="h-14.5 w-full border-0 bg-transparent text-[17px] placeholder:text-[#8b887f]"
          />
          <button
            type="submit"
            aria-label="Subscribe to newsletter"
            className="grid place-items-center border-0 bg-ink text-paper"
          >
            <ArrowRight />
          </button>
        </div>
        <label htmlFor={consentId} className="mt-4 flex items-start gap-2 text-[10px] leading-relaxed text-[#55524c]">
          <input id={consentId} name="consented" type="checkbox" required className="mt-0.5 size-4 accent-purple" />
          <span>I agree to receive optional GRAPHIC. newsletter emails. I can unsubscribe at any time.</span>
        </label>
        <p
          role={status === "error" ? "alert" : "status"}
          aria-live="polite"
          className="mt-3 max-w-115 text-[10px] leading-snug text-[#706d66]"
        >
          {message ||
            "New volumes, creator features and preorder reminders. Unsubscribe anytime."}
        </p>
      </form>
    </section>
  );
}
