import ContentPage from "@/components/content-page";
export default function ContactPage() {
  return (
    <ContentPage label="SUPPORT / CONTACT" title="Talk to us.">
      <p className="mb-7">
        Email support is not configured yet. Do not send passwords or full card
        details through any other channel.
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
