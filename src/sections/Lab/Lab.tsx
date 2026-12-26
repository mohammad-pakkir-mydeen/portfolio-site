import SectionHeading from "../../components/SectionHeading";
import Access from "./Access";
import Assistant from "./Assistant";
import Limiter from "./Limiter";
import Regions from "./Regions";
import Retention from "./Retention";
import Retry from "./Retry";

export default function Lab() {
  return (
    <section id="lab" data-source="src/sections/Lab" className="relative pb-10 pt-28 md:pt-32">
      <div className="section-container">
        <SectionHeading
          eyebrow="Lab"
          title="Don't just read about my work. Try to break it."
          description="Six live simulations of problems I worked on. They are simplified models that I wrote for this page, not code of my employers."
        />
        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <Access />
          <Limiter />
          <Retry />
          <Retention />
          <Regions />
          <Assistant />
        </div>
      </div>
    </section>
  );
}
