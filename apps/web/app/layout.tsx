import type { Metadata, Viewport } from "next";
import { DM_Mono, DM_Sans, Instrument_Serif, Noto_Nastaliq_Urdu } from "next/font/google";

import { WakePing } from "@/components/brand/WakePing";
import { institution } from "@/lib/institution";

import "./globals.css";

// DESIGN.md 2.3: DM Sans (body), Instrument Serif (display), DM Mono (labels), Nastaliq (Urdu).
const sans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-dm-sans",
  display: "swap",
});

const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-instrument-serif",
  display: "swap",
});

const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

const urdu = Noto_Nastaliq_Urdu({
  subsets: ["arabic"],
  weight: ["400", "600"],
  variable: "--font-nastaliq",
  display: "swap",
  preload: false, // only needed once Urdu text appears
});

export const metadata: Metadata = {
  title: {
    default: `${institution.productName} · ${institution.name}`,
    template: `%s · ${institution.productName}`,
  },
  description: `Verified answers to student questions at ${institution.name}: admissions, fees, deadlines, offices and policies.`,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${serif.variable} ${mono.variable} ${urdu.variable}`}
    >
      <body className="bg-bg text-text antialiased">
        <WakePing />
        {children}
      </body>
    </html>
  );
}
