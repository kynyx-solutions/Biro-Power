import usePageMeta from '../hooks/usePageMeta';
import { CareTips, CompareTable, CtaBand, HeroBattery, PageHero, SectionHead, WhyGrid } from '../components/common';

export default function WhyBattery() {
  usePageMeta(
    'Battery vs Petrol Reaper: Why Choose Byjo | Biro Power',
    'Why a battery reaper? Byjo runs 8 hours on one lithium charge with no petrol, no exhaust fumes and no engine servicing. Compare battery and engine reapers.'
  );

  return (
    <>
      <PageHero
        eyebrow="Why battery"
        title={<>Runs on electricity,<br /><span>not fuel</span></>}
        lede="Most walk-behind reapers run on small petrol or diesel engines. Byjo runs on electricity. Charge it overnight and cut all day."
        visual={<HeroBattery />}
      />

      <section className="light" aria-labelledby="benefits-title">
        <div className="wrap">
          <SectionHead id="benefits-title" eyebrow="Benefits" title="What changes with a battery" />
          <WhyGrid />
        </div>
      </section>

      <section aria-labelledby="compare-title">
        <div className="wrap">
          <SectionHead
            id="compare-title"
            eyebrow="Side by side"
            title={<>Byjo battery reaper<br />vs engine reaper</>}
            lede="A simple comparison with a typical petrol or diesel walk-behind reaper."
          />
          <div className="compare-dark"><CompareTable /></div>
        </div>
      </section>

      <section className="light" aria-labelledby="care-title">
        <div className="wrap">
          <SectionHead id="care-title" eyebrow="Battery care" title="Good habits for a long battery life" lede="Simple things that keep the lithium battery healthy, season after season." />
          <CareTips />
        </div>
      </section>

      <CtaBand />
    </>
  );
}
