import "./globals.css";
import type { Metadata } from "next";
import Header from "@/components/Header";

export const metadata: Metadata = {
  title: "Event Marketplace",
  description: "Basic themed UI",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <Header />

        <main className="container-page py-8">
          {children}
        </main>

        <footer className="mt-12 border-t border-black/5 py-8 text-sm text-[color:var(--muted)]">
          <div className="container-page">
            © {new Date().getFullYear()} Event Marketplace
          </div>
        </footer>
      </body>
    </html>
  );
}
