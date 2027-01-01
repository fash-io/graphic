import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { ScrollToTop } from "@/components/scroll-to-top";

const staatliches = localFont({
  src: "../public/fonts/staatliches-latin.woff2",
  weight: "400",
  variable: "--font-staatliches",
  display: "block",
});
const dmSans = localFont({
  src: "../public/fonts/DMSans-VariableFont_opsz,wght.ttf",
  weight: "100 900",
  variable: "--font-dmSans",
  display: "block",
});

const alegreya = localFont({
  src: "../public/fonts/alegreya-sans-latin.woff2",
  style: "normal",
  weight: "400",
  variable: "--font-alegreya",
  display: "block",
});

const description =
  "GRAPHIC. is an open call for original artwork. Selected designs become VOL. 001, the first run of graphic T-shirts. Anyone can submit, any style goes, and you keep ownership of your work.";

export const metadata: Metadata = {
  title: {
    default: "GRAPHIC. — Not another plain tee.",
    template: "%s — GRAPHIC.",
  },
  description,
  applicationName: "GRAPHIC.",
  icons: {
    icon: [
      {
        url: "/icon-light.svg",
        media: "(prefers-color-scheme: light)",
        type: "image/svg+xml",
      },
      {
        url: "/icon-dark.svg",
        media: "(prefers-color-scheme: dark)",
        type: "image/svg+xml",
      },
    ],
  },
  openGraph: {
    title: "GRAPHIC. — Not another plain tee.",
    description,
    siteName: "GRAPHIC.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "GRAPHIC. — Not another plain tee.",
    description,
  },
};

export const viewport: Viewport = {
  themeColor: "#edefea",
  colorScheme: "light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${staatliches.variable} ${dmSans.variable} ${alegreya.variable} bg-paper`}
    >
      <body className="bg-paper font-sans text-ink antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteHeader />
        <ScrollToTop />
        <main id="main">{children}</main>
        <SiteFooter />
        <div className="grain z-100" aria-hidden="true" />
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
