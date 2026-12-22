import type { Metadata } from "next";
import ContentPage from "@/components/content-page";

export const metadata: Metadata = {
  title: "Contact | GRAPHIC.",
  description: "Contact GRAPHIC.",
};

export default function ContactPage() {
  return (
    <ContentPage label="GRAPHIC. / CONTACT" title="Talk to us.">
      <p className="mb-7">
        Email support is not configured yet. Please check back when contact
        delivery is available.
      </p>
      <span
        aria-disabled="true"
        className="inline-flex min-h-13 cursor-not-allowed items-center justify-between gap-9 border border-[#706d66] bg-[#ddd9cf] px-5 text-[11px] font-bold uppercase tracking-[.08em] text-[#706d66] opacity-60"
      >
        Email unavailable
      </span>
    </ContentPage>
  );
}
