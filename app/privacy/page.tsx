import type { Metadata } from "next";
import { LegalBlock, LegalSheet } from "@/components/legal-sheet";

export const metadata: Metadata = {
  title: "Privacy",
  description:
    "How GRAPHIC. handles artwork submissions and the details sent with them.",
};

export default function PrivacyPage() {
  return (
    <LegalSheet
      slugLeft="GRAPHIC. — paperwork"
      slugRight="Privacy"
      title="Privacy."
    >
      <LegalBlock title="What we collect">
        <p>
          A job ticket includes your name, email address, optional social handle
          or website, design title, garment colour preference, notes and the
          artwork file you attach.
        </p>
      </LegalBlock>

      <LegalBlock title="Why we collect it">
        <p>
          We use the details and artwork to review your submission for VOL. 001
          and to reply to you at the email address you provide. We may use the
          reference number to identify the ticket in later messages.
        </p>
      </LegalBlock>

      <LegalBlock title="What we do not do">
        <p>
          We do not sell your details or artwork. We do not publish or
          commercially use your artwork without a separate written agreement
          with you.
        </p>
      </LegalBlock>

      <LegalBlock title="Storage and access">
        <p>
          Submission details are stored in the submission database. Artwork
          files are stored as uploaded files. Only people who need to review
          submissions or reply to you have access.
        </p>
        <p>
          Submitted details and files are kept for as long as needed to review
          the work and respond. There is no automatic deletion schedule for
          unprinted or rejected submissions.
        </p>
      </LegalBlock>

      <LegalBlock title="Questions or withdrawal">
        <p>
          Email{" "}
          <a className="link" href="mailto:graphicsteestore@gmail.com">
            graphicsteestore@gmail.com
          </a>{" "}
          if you have a privacy question, want to correct your details, or want
          to withdraw a submission or request deletion. Include the ticket
          reference if you have it.
        </p>
      </LegalBlock>
    </LegalSheet>
  );
}
