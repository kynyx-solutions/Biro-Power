import CountUp from '../components/CountUp';
import usePageMeta from '../hooks/usePageMeta';
import { useState } from 'react';
import { CtaBand, HeroRecognition, PageHero } from '../components/common';

// Founder photos: drop square images (at least 600×600) at these paths.
// Until a photo exists, the card shows the person's initials.
const FOUNDERS = [
  {
    name: 'Rajnish Kumar',
    role: 'Founder & CEO',
    photo: '/images/founder-rajnish-kumar.webp',
    bio: [
      "Rajnish grew up the son of a farmer in Bihar and saw first-hand how hard harvest season is for families working a few acres. That is the problem he set out to solve with Biro Power.",
      'An alumnus of the Indian Institute of Management Kashipur with 14 years of industry experience, he has led Biro Power since 2021, taking the Byjo reaper from idea to a machine built and sold in Bihar.',
    ],
    highlights: ['IIM Kashipur alumnus', '14 years in industry', "Farmer's son from Bihar"],
  },
  {
    name: 'Maya Ramsamujh Verma',
    role: 'Co-Founder & Director',
    photo: '/images/founder-maya-verma.webp',
    bio: [
      'Maya co-founded Biro Power and helps steer the company as a director, building the partnerships that take the Byjo reaper from the workshop to farmers, FPOs and institutions.',
      'On 15 August 2026, on the occasion of Independence Day, she represented Biro Power at the President\'s "At Home" reception at Rashtrapati Bhavan, where Biro was one of five startups invited from across India.',
    ],
    highlights: ['Co-founder & director', 'Rashtrapati Bhavan "At Home" 2026', 'Represents Biro nationally'],
  },
];

function FounderPhoto({ name, src }) {
  const [failed, setFailed] = useState(false);
  const words = name.split(' ').filter(Boolean);
  const initials = `${words[0][0]}${words.length > 1 ? words[words.length - 1][0] : ''}`;
  return (
    <div className="leader-photo">
      {failed ? (
        <span className="leader-initials" aria-hidden="true">{initials}</span>
      ) : (
        <img src={src} alt={`Portrait of ${name}`} width="600" height="600" loading="lazy" onError={() => setFailed(true)} />
      )}
    </div>
  );
}

export default function About() {
  usePageMeta(
    'About Biro Power: Makers of the Byjo Battery Reaper, Patna, Bihar',
    'Biro Power Private Limited, Patna, Bihar, makes the Byjo battery harvester reaper. Founded in 2021 by Rajnish Kumar, son of a farmer and IIM Kashipur alumnus.'
  );

  return (
    <>
      <PageHero
        eyebrow="Who makes Byjo"
        title={<>Built by a farmer's son,<br /><span>in Bihar</span></>}
        lede="Biro Power Private Limited designs, builds and supports the Byjo Harvester Reaper from Patna, Bihar."
        visual={<HeroRecognition />}
      />

      <section aria-labelledby="story-title">
        <div className="wrap about">
          <div className="reveal">
            <div className="eyebrow">Our story</div>
            <h2 id="story-title" className="h2" style={{ margin: '12px 0 24px' }}>Why we build it</h2>
            <p className="big">Rajnish Kumar grew up the son of a farmer in Bihar. He started Biro Power to build a harvesting machine that small and marginal farmers could actually afford, run and maintain.</p>
            <p>Founded in 2021 and headquartered in Patna, Biro Power makes one product, the Byjo Harvester Reaper: designed, built and supported in Bihar.</p>
          </div>
          <div className="mission reveal">
            <div className="eyebrow">Mission</div>
            <p>Put a clean, battery-powered harvester within reach of the smallholder: the farmer working one or two acres, not a hundred.</p>
            <div className="mission-figures stagger">
              <div><b><CountUp to={10000} suffix="+" /></b><span>Villages targeted</span></div>
              <div><b><CountUp to={1} suffix="M" duration={900} /></b><span>Farmers by 2030</span></div>
            </div>
          </div>
        </div>
      </section>

      <section className="light" aria-labelledby="team-title">
        <div className="wrap">
          <div className="head reveal">
            <div>
              <div className="eyebrow">Leadership</div>
              <h2 id="team-title" className="h2" style={{ marginTop: 12 }}>The people behind Byjo</h2>
            </div>
          </div>
          <div className="leader-grid stagger">
            {FOUNDERS.map((f) => (
              <div className="leader" key={f.name}>
                <FounderPhoto name={f.name} src={f.photo} />
                <b>{f.name}</b>
                <small>{f.role}</small>
                {f.bio.map((para) => <p key={para.slice(0, 24)}>{para}</p>)}
                <ul className="leader-tags">
                  {f.highlights.map((h) => <li key={h}>{h}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
