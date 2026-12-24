import type { Metadata, Viewport } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { Shell } from "@/components/Shell";

const anek = Anek_Bangla({ variable: "--font-anek", subsets: ["latin", "bengali"], display: "swap" });
const hind = Hind_Siliguri({ variable: "--font-hind", subsets: ["latin", "bengali"], weight: ["400", "500", "600", "700"], display: "swap" });

export const metadata: Metadata = {
  title: { default: "Onward: the arrivals board for your new life", template: "%s | Onward" },
  description:
    "Onward shows immigrants the one step that unlocks the most others, across law, work, housing, English and papers, and gets a real person to approve it.",
};
export const viewport: Viewport = { themeColor: "#0e3440" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${anek.variable} ${hind.variable}`} suppressHydrationWarning>
      <body className="min-h-dvh flex flex-col antialiased">
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
