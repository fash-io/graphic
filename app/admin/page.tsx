import type { Metadata } from "next";
import { desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { submissions } from "@/lib/db/schema";

export const metadata: Metadata = {
  title: "Upload desk",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default async function AdminPage() {
  const rows = await db
    .select()
    .from(submissions)
    .orderBy(desc(submissions.createdAt))
    .limit(200);

  return (
    <section className="mx-auto max-w-360 px-5 py-10 sm:px-8 lg:px-12 lg:py-16">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="tag text-muted">GRAPHIC. private desk</p>
          <h1 className="display mt-3 text-[clamp(3rem,7vw,6.5rem)] leading-[0.84]">
            Upload desk.
          </h1>
        </div>
        <p className="text-[0.9375rem] text-muted">
          {rows.length} recent submissions
        </p>
      </div>

      <div className="mt-10 overflow-x-auto border-[1.5px] border-ink bg-surface">
        <table className="w-full min-w-245 border-collapse text-left text-[0.9375rem]">
          <thead>
            <tr className="border-b-[1.5px] border-ink bg-paper">
              <th className="p-4 tag text-muted">Received</th>
              <th className="p-4 tag text-muted">Reference</th>
              <th className="p-4 tag text-muted">Creator</th>
              <th className="p-4 tag text-muted">Email</th>
              <th className="p-4 tag text-muted">Design</th>
              <th className="p-4 tag text-muted">File</th>
              <th className="p-4 tag text-muted">Notes</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b border-ink/25 align-top">
                <td className="p-4 whitespace-nowrap">
                  {row.createdAt.toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </td>
                <td className="p-4 font-semibold whitespace-nowrap">
                  {row.reference}
                </td>
                <td className="p-4">{row.name}</td>
                <td className="p-4">
                  <a className="link" href={`mailto:${row.email}`}>
                    {row.email}
                  </a>
                </td>
                <td className="p-4">
                  <strong>{row.title}</strong>
                  <span className="block text-muted">{row.colour}</span>
                </td>
                <td className="p-4">
                  <a
                    className="link"
                    href={`/api/admin/artwork?pathname=${encodeURIComponent(row.filePathname)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Open artwork
                  </a>
                  <span className="block break-all text-muted">
                    {row.fileName}
                  </span>
                  <span className="block text-muted">
                    {formatBytes(row.fileSize)} · {row.fileType}
                  </span>
                </td>
                <td className="p-4 max-w-md">{row.description ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
