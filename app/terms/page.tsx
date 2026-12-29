import type { Metadata } from "next";
import { LegalBlock, LegalSheet } from "@/components/legal-sheet";

export const metadata: Metadata = {
  title: "Terms",
  description: "Simple terms for sending artwork to GRAPHIC. VOL. 001.",
};

export default function TermsPage() {
  return (
    <LegalSheet
      slugLeft="GRAPHIC. — paperwork"
      slugRight="Terms"
      title="Terms."
      intro={
        <p>
          These terms cover artwork submissions to GRAPHIC. VOL. 001. They are intentionally
          simple: sending work is not a sale, a guarantee of selection or a commercial licence.
        </p>
      }
    >
      <LegalBlock title="Sending artwork">
        <p>
          Send one original design per job ticket. You confirm that you made the artwork or
          have permission to send it. A submission does not guarantee that your work will be
          selected.
        </p>
        <p>
          Sending artwork gives GRAPHIC. permission to view and review it for VOL. 001 only.
          This permission does not transfer ownership or give GRAPHIC. a commercial licence.
        </p>
      </LegalBlock>

      <LegalBlock title="If the artwork is selected">
        <p>
          Any edits, creator credit, compensation and commercial licence will be discussed
          separately and agreed in writing before anything is printed, sold or commercially
          used.
        </p>
      </LegalBlock>

      <LegalBlock title="Ownership">
        <p>
          You keep ownership of your artwork. Nothing is printed, sold or licensed without a
          separate written agreement with you first.
        </p>
      </LegalBlock>

      <LegalBlock title="Questions">
        <p>
          Email <a className="link" href="mailto:graphicsteestore@gmail.com">graphicsteestore@gmail.com</a>{" "}
          before sending work if anything is unclear.
        </p>
      </LegalBlock>
    </LegalSheet>
  );
}
