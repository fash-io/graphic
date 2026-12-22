import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import BagDrawer from "@/components/bag-drawer";
import { BagProvider } from "@/lib/bag";

export const metadata: Metadata = {
  title: "GRAPHIC. — The world is the designer",
  description:
    "Original graphic T-shirts from different artists and perspectives. Discover VOL. 001.",
  icons: {
    icon: [
      {
        url: "/icon.svg",
        type: "image/svg+xml",
      },
    ],
    apple: "/icon.svg",
  },
};

export const viewport: Viewport = {
  colorScheme: "light",
  themeColor: "#f2f0e9",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link
          rel="preload"
          href="/fonts/DMSans-VariableFont_opsz,wght.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="use-credentials"
        />
        <link
          rel="preload"
          href="/fonts/ArchivoBlack-Regular.ttf"
          as="font"
          type="font/ttf"
          crossOrigin="use-credentials"
        />
      </head>
      <body className="antialiased">
        <BagProvider>
          {children}
          <BagDrawer />
        </BagProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
