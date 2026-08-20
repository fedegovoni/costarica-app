import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { Map, CalendarDays, Info } from "lucide-react";
import { trip } from "@/lib/itinerary";
import "./globals.css";

export const metadata: Metadata = {
  title: "Costa Rica 2026/27",
  description: "Itinerario, giorno per giorno, mappa e informazioni di viaggio.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1c4d31",
};

const VOCI = [
  { href: "/mappa", label: "Mappa", Icon: Map },
  { href: "/giorni", label: "Giorni", Icon: CalendarDays },
  { href: "/info", label: "Info", Icon: Info },
];

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it">
      <body className="min-h-dvh flex flex-col">
        <header className="bg-giungla-700 text-sabbia-50">
          <div className="mx-auto w-full max-w-5xl px-4 py-3 flex items-center justify-between gap-4">
            <Link href="/giorni" className="font-semibold tracking-tight">
              🇨🇷 {trip.titolo}
            </Link>
            <nav aria-label="Sezioni principali" className="hidden sm:flex gap-1">
              {VOCI.map(({ href, label, Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="px-3 py-2 rounded-md hover:bg-giungla-600 flex items-center gap-2 text-sm"
                >
                  <Icon size={18} aria-hidden />
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </header>

        <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-5 pb-24 sm:pb-8">{children}</main>

        {/* Navigazione mobile: pollice, non indice. */}
        <nav
          aria-label="Sezioni principali"
          className="sm:hidden fixed bottom-0 inset-x-0 bg-giungla-700 text-sabbia-50 border-t border-giungla-600"
        >
          <ul className="flex">
            {VOCI.map(({ href, label, Icon }) => (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  className="flex flex-col items-center gap-1 py-3 text-xs min-h-[56px] justify-center"
                >
                  <Icon size={22} aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </body>
    </html>
  );
}
