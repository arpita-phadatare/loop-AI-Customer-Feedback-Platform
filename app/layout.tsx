
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "LOOP – AI Customer Feedback Intelligence",
    template: "%s | LOOP",
  },
  description:
    "Transform customer feedback into actionable intelligence with LOOP's AI-powered customer feedback platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
