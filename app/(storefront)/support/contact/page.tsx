import ContentPage from "@/components/content-page";
export default function ContactPage() {
  return (
    <ContentPage label="SUPPORT / CONTACT" title="Talk to us.">
      <p className="mb-7">
        For confirmed launch support, use the official customer email shown in
        the order confirmation. Do not send passwords or full card details.
      </p>
      <a
        className="inline-flex min-h-13 items-center justify-between gap-9 border border-current bg-ink px-5 text-[11px] font-bold uppercase tracking-[.08em] text-paper transition-transform hover:-translate-y-0.75"
        href="mailto:hello@graphic.studio"
      >
        Email GRAPHIC.
      </a>
    </ContentPage>
  );
}
