import type { Metadata } from "next";
import "./globals.css";
import { LocaleProvider } from "../components/LocaleProvider";
import { ToastProvider } from "../components/Toast";
import { Header } from "../components/Header";

export const metadata: Metadata = {
  title: "Aphorism Manager",
  description: "Manage your collection of aphorisms",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ru" suppressHydrationWarning>
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <LocaleProvider>
          <ToastProvider>
            <Header />
            {children}
          </ToastProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
