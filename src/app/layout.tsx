import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DigiFarm | Digital Farm Management",
  description: "Manage crops, expenses, irrigation, inventory, and revenue from one modern farm dashboard.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
