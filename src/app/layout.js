import "./globals.css";

import { loadContent } from "@/lib/loadContent";

export async function generateMetadata() {
  const { site } = await loadContent();

  return {
    title: site.title,
    description: site.description,
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
