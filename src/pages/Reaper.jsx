import usePageMeta from '../hooks/usePageMeta';
import Anatomy from '../components/Anatomy';
import { CtaBand, CtaButtons, SectionHead, SpecList } from '../components/common';
import { REAPER_ALT, REAPER_IMG } from '../data/site';

export default function Reaper() {
  usePageMeta(
    'Byjo Harvester Reaper: Battery Specs, 48V 100Ah, 8 hr | Biro Power',
    'Byjo Harvester Reaper specifications: lithium battery 48V 100Ah, 8 hours run time, 4 hours charging, walk-behind multi-row crop reaper. Price on request.'
  );

  return (
    <>
      <section className="page-hero product-hero">
        <div className="wrap machine">
          <div>
            <span className="flag">Now selling</span>
            <div className="eyebrow" style={{ display: 'block', marginTop: 22 }}>The Reaper</div>
            <h1 className="display page-title">Byjo Harvester Reaper</h1>
            <p className="lede">A walk-behind, multi-row crop reaper powered by a lithium battery. Built for the small farmer's field: light enough to push, strong enough to cut all day.</p>
            <CtaButtons />
          </div>
          <div className="machine-stage">
            <img src={REAPER_IMG} width="1200" height="675" fetchPriority="high" alt={REAPER_ALT} />
          </div>
        </div>
      </section>

      <section className="light" aria-labelledby="parts-title">
        <div className="wrap">
          <SectionHead id="parts-title" eyebrow="Know the machine" title="Tap a part to learn more" lede="A quick tour of the Byjo Harvester Reaper, from the crop dividers at the front to the handle at the back." />
          <div className="reveal"><Anatomy /></div>
        </div>
      </section>

      <section aria-labelledby="spec-title">
        <div className="wrap machine">
          <div className="reveal">
            <div className="eyebrow">Specifications</div>
            <h2 id="spec-title" className="h2" style={{ margin: '12px 0 8px' }}>What's inside</h2>
            <p className="lede">More details such as cutting width and weight are shared on request.</p>
          </div>
          <div className="reveal"><SpecList /></div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
