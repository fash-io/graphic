import ContentPage from '@/components/content-page'
const faqs = [
  ['What sizes are available?', 'The launch fit will be available in XS–XXL, subject to stock and preorder demand.'],
  ['Is the fit oversized?', 'Yes. The launch direction is one oversized unisex fit. Final approved measurements will be published before launch.'],
  ['How are payments handled?', 'Checkout will use a server-verified payment provider. Never submit payment details through this website.'],
  ['Can I cancel or change an order?', 'Contact support with your order reference and email as soon as possible. Cancellation and return eligibility will be confirmed by the fulfilment team.'],
]
export default function FAQsPage() {
  return (
    <ContentPage label="SUPPORT" title="FAQs">
      {faqs.map(([question, answer]) => (
        <article className="border-t border-ink py-6" key={question}>
          <h2 className="mb-2 text-lg">{question}</h2>
          <p className="text-[#706d66]">{answer}</p>
        </article>
      ))}
    </ContentPage>
  )
}
