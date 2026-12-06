import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DigiFarm | Digital Farm Management",
  description:
    "Manage crops, costs, watering, supplies, and sales in one place.",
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
