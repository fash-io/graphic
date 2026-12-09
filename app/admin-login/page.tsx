import type { Metadata } from "next";

export const metadata: Metadata = { title: "Admin login | GRAPHIC." };

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-svh place-items-center bg-ink text-paper">
      <form
        action="/api/admin/login"
        method="post"
        className="flex w-[min(440px,88vw)] flex-col"
      >
        <p className="text-[9px] tracking-[.12em] text-purple">
          GRAPHIC. / PRIVATE
        </p>
        <h1 className="mb-10 mt-3 font-display text-13.5 font-normal leading-[.9] tracking-[-.06em]">
          Owner access
        </h1>
        <label
          htmlFor="password"
          className="mb-2 text-[9px] uppercase tracking-widest"
        >
          Admin password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="h-[52px] border border-[#777] bg-transparent px-3 text-paper"
        />
        <button
          type="submit"
          className="mt-3 h-[52px] border-0 bg-purple text-[10px] uppercase tracking-widest text-paper"
        >
          Enter dashboard
        </button>
      </form>
    </main>
  );
}
