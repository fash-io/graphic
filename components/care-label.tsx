import type { ReactNode } from "react";
import { GHash } from "@/components/logo";

function OwnershipIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="care-icon"
    >
      <circle cx="24" cy="24" r="19" stroke="currentColor" strokeWidth="2.2" />
      <path
        d="M30.5 18.4a9.4 9.4 0 1 0 0 11.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="square"
      />
    </svg>
  );
}

function ReviewIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="care-icon"
    >
      <path
        d="M4 24c5.5-8.5 12-12.5 20-12.5S38.5 15.5 44 24c-5.5 8.5-12 12.5-20 12.5S9.5 32.5 4 24Z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="miter"
      />
      <circle cx="24" cy="24" r="5.6" stroke="currentColor" strokeWidth="2.2" />
    </svg>
  );
}

function AgreementIcon() {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className="care-icon"
    >
      <path
        d="M9 5h30v38H9z"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="miter"
      />
      <path
        d="M15 13h18M15 19h18M15 25h11"
        stroke="currentColor"
        strokeWidth="2.2"
      />
      <path
        d="M14 35.5c2.4-3.2 4.2-3.4 6.1-.4s3.6 2.3 5.8-.5 4.4-2.6 8-1.2"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="square"
      />
    </svg>
  );
}

const ROWS: { icon: ReactNode; title: string; body: string }[] = [
  {
    icon: <OwnershipIcon />,
    title: "You keep ownership.",
    body: "The copyright in your artwork stays with you. Sending it in for review doesn't hand it over, and we don't ask you to sign it away.",
  },
  {
    icon: <ReviewIcon />,
    title: "Review means review.",
    body: "A submission lets us look at the work for VOL. 001 and nothing more. No printing, selling or licensing without a separate agreement.",
  },
  {
    icon: <AgreementIcon />,
    title: "If we print it, we agree first.",
    body: "Edits, credit, fee and commercial use are discussed and written down separately. Being selected starts a conversation, not a contract.",
  },
];

export function CareLabel() {
  return (
    <div className="relative mx-auto w-full max-w-[47rem] px-2 py-6 sm:px-5">
      <div className="care-label">
        <div className="thread" aria-hidden="true" />

        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 pb-4">
          <p>
            <GHash className="text-[1.7rem]" />
            <span className="sr-only">GRAPHIC.</span>
          </p>
          <p className="tag max-w-[17rem] text-right leading-relaxed text-muted">
            Care label — for the artwork, not the shirt
          </p>
        </div>

        {ROWS.map((row) => (
          <div key={row.title} className="care-row">
            {row.icon}
            <div>
              <h3 className="display text-[clamp(1.45rem,2.4vw,1.85rem)] leading-[0.95]">
                {row.title}
              </h3>
              <p className="mt-1.5 max-w-[52ch] text-[0.9375rem] leading-[1.65]">
                {row.body}
              </p>
            </div>
          </div>
        ))}

        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-4 border-t-[1.5px] border-ink pt-4">
          <div>
            <p className="tag">100% original artwork</p>
            <p className="mt-1 max-w-[34ch] text-[0.8125rem] leading-relaxed text-muted">
              If selected, everything is agreed in writing before anything is
              printed.
            </p>
          </div>
          <div className="flex items-end gap-3">
            <div className="barcode" aria-hidden="true" />
            <p className="tag whitespace-nowrap">VOL. 001</p>
          </div>
        </div>
      </div>
    </div>
  );
}
