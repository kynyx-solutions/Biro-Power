import usePageMeta from '../hooks/usePageMeta';
import { Link } from 'react-router-dom';
import DayInTheField from '../components/DayInTheField';
import CountUp from '../components/CountUp';
import Tilt from '../components/Tilt';
import { BuyerGrid, CtaBand, SectionHead } from '../components/common';
import { PHONE_HREF, REAPER_ALT, REAPER_IMG } from '../data/site';

export default function Home() {
  usePageMeta(
    'Byjo Battery Harvester Reaper: 8 hr Run Time | Biro Power, Bihar',
    'Byjo Harvester Reaper by Biro Power: a lithium battery walk-behind crop reaper (48V 100Ah, 8 hr run time, 4 hr charging). No petrol, no smoke. Made in Bihar for small farmers.'
  );

  return (
    <>
      <section className="hero-x" aria-labelledby="hero-title">
        <div className="hero-x-grid" aria-hidden="true" />
        <div className="wrap hero-x-inner">
          <div className="hero-x-copy">
            <h1 id="hero-title" className="hero-x-title">
              <span className="ln"><span>Harvest</span></span>
              <span className="ln"><span>all day on</span></span>
              <span className="ln accent"><span>one charge</span></span>
            </h1>
            <p className="hero-x-lede">
              The Byjo Harvester Reaper is a walk-behind crop reaper powered by a 48V lithium battery.
              8 hours of cutting, 4 hours to recharge, zero fuel.
            </p>
            <div className="cta-row hero-x-cta">
              <a className="btn btn-primary btn-shine" href={PHONE_HREF}>Call for price</a>
              <Link className="btn btn-glass" to="/contact">Book a field demo</Link>
            </div>
            <ul className="hero-x-trust">
              <li>Field demos</li>
              <li>Delivery</li>
              <li>Spare parts &amp; service</li>
            </ul>
          </div>

          <div className="hero-x-stage">
            <div className="rings" aria-hidden="true">
              <span /><span /><span />
            </div>
            <div className="hero-x-machine">
              <Tilt max={5}>
                <img src={REAPER_IMG} width="1200" height="675" fetchPriority="high" alt={REAPER_ALT} />
              </Tilt>
            </div>
            <div className="float-card fc-1"><b><CountUp to={8} /> hr</b><span>Run time</span></div>
            <div className="float-card fc-2"><b><CountUp to={48} />V</b><span>100Ah lithium</span></div>
            <div className="float-card fc-3"><b><CountUp to={4} /> hr</b><span>Full charge</span></div>
          </div>
        </div>

        <div className="ticker" aria-hidden="true">
          <div className="ticker-track">
            {[0, 1].map((k) => (
              <div className="ticker-set" key={k}>
                <span>8 hours on one charge</span><i />
                <span>No petrol</span><i />
                <span>No smoke</span><i />
                <span>48V 100Ah lithium</span><i />
                <span>4 hour charging</span><i />
                <span>Made in Bihar</span><i />
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="dark day-section" aria-labelledby="day-title">
        <div className="wrap">
          <SectionHead
            id="day-title"

            eyebrow="One charge, one day"
            title="From 6 AM to the last row"
            lede="Start the day with a full battery and keep cutting for about 8 hours. Plug it in at night and it's charged again in 4."
          />
          <div className="reveal"><DayInTheField /></div>
        </div>
      </section>

      <section className="light" aria-labelledby="who-title">
        <div className="wrap">
          <SectionHead
            id="who-title"
            eyebrow="Who it's for"
            title="Built for small farms"
            lede="We sell directly, with field demos, delivery and spare parts. No middlemen."
          />
          <BuyerGrid />
          <div className="more-link reveal"><Link to="/how-to-buy">How buying works →</Link></div>
        </div>
      </section>

      <section aria-labelledby="story-title">
        <div className="wrap story-teaser">
          <div className="reveal">
            <div className="eyebrow">Made in Bihar</div>
            <h2 id="story-title" className="h2" style={{ marginTop: 12 }}>A farmer&apos;s son&apos;s answer to harvest season</h2>
            <p className="lede" style={{ marginTop: 18 }}>
              Biro Power was founded in Patna in 2021 by Rajnish Kumar, the son of a farmer in Bihar.
              Byjo is the machine he set out to build for small farms: simple to run and free of fuel.
            </p>
            <div className="more-link"><Link to="/about">Meet the team →</Link></div>
          </div>
          <div className="story-facts stagger">
            <div><b>2021</b><span>Founded in Patna, Bihar</span></div>
            <div><b>15 Aug 2026</b><span>Invited to Rashtrapati Bhavan&apos;s &ldquo;At Home&rdquo; reception</span></div>
            <div><b>1 of 5</b><span>Startups from across India at the reception</span></div>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
