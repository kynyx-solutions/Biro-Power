import usePageMeta from '../hooks/usePageMeta';
import { CtaBand, HeroServices, PageHero, SectionHead, Steps } from '../components/common';
import { PHONE_HREF, PHONE_LABEL } from '../data/site';


export default function HowToBuy() {
  usePageMeta(
    'How to Buy the Byjo Battery Reaper | Price, Demo, Delivery | Biro Power',
    'How to buy the Byjo battery harvester reaper: call for the price, book a field demo, order and delivery, with support from Bihar. Field demos, delivery and spare parts for farmers, FPOs and custom hiring centres.'
  );

  return (
    <>
      <PageHero
        eyebrow="How to buy"
        title={<>From first call<br /><span>to your field</span></>}
        lede="We deal with farmers, FPOs and custom hiring centres directly. No middlemen."
        visual={<HeroServices />}
      >
        <div className="cta-row" style={{ marginTop: 28 }}>
          <a className="btn btn-primary" href={PHONE_HREF}>Call {PHONE_LABEL}</a>
        </div>
      </PageHero>

      <section className="light" aria-labelledby="steps-title">
        <div className="wrap">
          <SectionHead id="steps-title" eyebrow="Four steps" title="How buying works" />
          <Steps />
        </div>
      </section>

      <section className="light" aria-labelledby="ready-title">
        <div className="wrap split">
          <div className="reveal">
            <div className="eyebrow">Before you call</div>
            <h2 id="ready-title" className="h2" style={{ marginTop: 12 }}>Keep this ready</h2>
          </div>
          <ul className="checklist stagger">
            <li>Your district and village</li>
            <li>Crops you grow</li>
            <li>Land size in acres or bigha</li>
            <li>Whether you are a farmer, FPO or custom hiring centre</li>
          </ul>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
