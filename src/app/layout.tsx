import type { Metadata } from "next";
import {
  Baloo_2,
  Be_Vietnam_Pro,
  Coiny,
  Cormorant_Garamond,
  Mali,
} from "next/font/google";
import "./globals.css";

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["vietnamese", "latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
  display: "swap",
});

const mali = Mali({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "600"],
  variable: "--font-hand",
  display: "swap",
});

const coiny = Coiny({
  subsets: ["vietnamese", "latin"],
  weight: ["400"],
  variable: "--font-festival",
  display: "swap",
});

const baloo2 = Baloo_2({
  subsets: ["vietnamese", "latin"],
  weight: ["600", "700", "800"],
  variable: "--font-chunky",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Hỏi đáp cùng Demo",
  description:
    "Bạn có thể hỏi, thử thách hoặc đơn giản là viết một điều muốn nói với toi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      suppressHydrationWarning
      className={`${beVietnamPro.variable} ${cormorant.variable} ${mali.variable} ${coiny.variable} ${baloo2.variable}`}
    >
      <body
        suppressHydrationWarning
        className="min-h-screen antialiased selection:bg-[#f5c156]/35 selection:text-[#fff8e7]"
      >
        {children}
      </body>
    </html>
  );
}
