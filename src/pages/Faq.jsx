import usePageMeta from '../hooks/usePageMeta';
import { CtaBand, FaqList, HeroWhatsApp, PageHero } from '../components/common';

export default function Faq() {
  usePageMeta(
    'Byjo Battery Reaper FAQ: Run Time, Charging, Price | Biro Power',
    'Answers about the Byjo battery harvester reaper: 8 hour run time, 4 hour charging, no petrol needed, price on request, field demos, delivery, spare parts and FPO bulk orders.'
  );

  return (
    <>
      <PageHero eyebrow="FAQ" title={<>Common<br /><span>questions</span></>} lede="Can't find your answer? Call or WhatsApp us and we'll help." visual={<HeroWhatsApp />} />
      <section className="light">
        <div className="wrap">
          <FaqList />
        </div>
      </section>
      <CtaBand />
    </>
  );
}
