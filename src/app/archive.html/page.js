import { Footer } from "@/components/Footer/Footer";
import { Header } from "@/components/Header/Header";
import { SpecialsArchive } from "@/components/SpecialsArchive/SpecialsArchive";
import { loadContent } from "@/lib/loadContent";

export const dynamic = "force-dynamic";

export default async function ArchivePage() {
  const { site, specials } = await loadContent();

  return (
    <>
      <Header
        brand={site.brand}
        navigation={[{ label: "Back to homepage", href: "/" }]}
      />
      <main id="top">
        <SpecialsArchive weeks={specials.weeks} />
      </main>
      <Footer content={site.footer} />
    </>
  );
}
