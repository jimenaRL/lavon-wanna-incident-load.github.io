import { Footer } from "@/components/Footer/Footer";
import { Header } from "@/components/Header/Header";
import { InvoiceGenerator } from "@/components/InvoiceGenerator/InvoiceGenerator";
import { loadContent } from "@/lib/loadContent";

export const metadata = {
  title: "Invoice Generator | Crumb & Co",
  description: "Create catering invoices for Crumb & Co.",
};

export default async function InvoicePage() {
  const { site } = await loadContent();

  return (
    <>
      <Header
        brand={site.brand}
        navigation={[{ label: "Back to homepage", href: "/" }]}
      />
      <main id="top">
        <InvoiceGenerator />
      </main>
      <Footer content={site.footer} />
    </>
  );
}
