import { About } from "@/components/About/About";
import { Bakes } from "@/components/Bakes/Bakes";
import { Contact } from "@/components/Contact/Contact";
import { Footer } from "@/components/Footer/Footer";
import { Header } from "@/components/Header/Header";
import { Hero } from "@/components/Hero/Hero";
import { Hours } from "@/components/Hours/Hours";
import { Location } from "@/components/Location/Location";
import { Specials } from "@/components/Specials/Specials";
import { loadContent } from "@/lib/loadContent";

export const dynamic = "force-dynamic";

export default async function Home() {
  const { site, bakes, hours, specials } = await loadContent();

  return (
    <>
      <Header brand={site.brand} navigation={site.navigation} />
      <main id="main-content">
        <Hero content={site.hero} hours={hours} />
        <About content={site.about} />
        <Bakes content={site.bakes} bakes={bakes} />
        <Specials content={site.specials} specials={specials.weeks[0]} />
        <Hours content={site.hours} schedule={hours.schedule} />
        <Location content={site.location} />
        <Contact content={site.contact} />
      </main>
      <Footer content={site.footer} />
    </>
  );
}
