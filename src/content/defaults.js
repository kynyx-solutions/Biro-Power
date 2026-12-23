import { DEFAULT_LAYOUTS } from './blocks.js';

/*
 * Every editable word, list, contact detail and SEO setting on the website.
 * These are the defaults. Edits made in Admin → Website are saved in the database and
 * merged over this (objects merge key by key; lists are replaced as a whole).
 * Plain JSON-friendly values only: this file is also read by the server (sitemap, SEO tags).
 */

export const PAGES = [
  { key: 'home', path: '/', label: 'Home' },
  { key: 'reaper', path: '/byjo-harvester-reaper', label: 'The Reaper' },
  { key: 'whyBattery', path: '/why-battery', label: 'Why battery' },
  { key: 'howToBuy', path: '/how-to-buy', label: 'How to buy' },
  { key: 'about', path: '/about', label: 'About' },
  { key: 'faq', path: '/faq', label: 'FAQ' },
  { key: 'contact', path: '/contact', label: 'Contact' },
  { key: 'blog', path: '/blog', label: 'Blog' },
];

// Addresses custom pages may not use (the site's own pages and system paths).
export const RESERVED_SLUGS = ['byjo-harvester-reaper', 'why-battery', 'how-to-buy', 'about', 'faq', 'contact', 'blog', 'admin', 'api', 'assets', 'images', 'app', 'app.html', 'index', 'sitemap.xml', 'robots.txt', 'favicon.svg', 'favicon.png', 'apple-touch-icon.png'];

const REAPER_IMAGE = '/images/byjo-harvester-reaper.webp';

export const DEFAULT_CONTENT = {
  // Order and visibility of the blocks on each page (Admin → Website → Pages).
  layouts: DEFAULT_LAYOUTS,

  business: {
    companyName: 'Biro Power Private Limited',
    brand: 'Byjo',
    productName: 'Byjo Battery Harvester Reaper',
    phone: '+917903085163',
    phoneLabel: '+91 79030 85163',
    whatsapp: '917903085163',
    whatsappMessage: 'Namaste, mujhe Byjo Battery Harvester Reaper ki jaankari chahiye.',
    email: 'biropowr@gmail.com',
    address: 'Indu Villa, Sanatan Colony, Bhootnath Road, B.H.C., Patna, Bihar 800026',
    addressShort: 'Patna, Bihar',
    city: 'Patna',
    region: 'Bihar',
    postalCode: '800026',
    cin: 'U31900BR2021PTC049916',
    foundingYear: '2021',
    reaperImage: REAPER_IMAGE,
    reaperAlt: 'Byjo battery-powered walk-behind harvester reaper in orange, with four red crop dividers, chain-driven cutter bar and push handle',
    footerTagline: 'The battery harvester reaper built in Bihar for small farmers. 8 hours on one charge.',
  },

  specs: [
    { label: 'Power', value: 'Lithium battery' },
    { label: 'Battery', value: '48V · 100Ah' },
    { label: 'Run time', value: '8 hours per charge' },
    { label: 'Charging time', value: '4 hours' },
    { label: 'Type', value: 'Walk-behind, multi-row' },
    { label: 'Price', value: 'On request' },
  ],

  cta: {
    eyebrow: 'Farmer, FPO or hiring centre?',
    title: 'Get the price or book a field demo',
    text: 'Call us for the Byjo reaper price, a field demo, delivery, spare parts, or bulk orders for FPOs and custom hiring centres.',
    secondary: 'Contact details',
  },

  home: {
    hero: {
      line1: 'Harvest',
      line2: 'all day on',
      line3: 'one charge',
      lede: 'The Byjo Harvester Reaper is a walk-behind crop reaper powered by a 48V lithium battery. 8 hours of cutting, 4 hours to recharge, zero fuel.',
      primaryCta: 'Call for price',
      secondaryCta: 'Book a field demo',
      trust: ['Field demos', 'Delivery', 'Spare parts & service'],
      cards: [
        { value: '8', unit: ' hr', label: 'Run time' },
        { value: '48', unit: 'V', label: '100Ah lithium' },
        { value: '4', unit: ' hr', label: 'Full charge' },
      ],
      ticker: ['8 hours on one charge', 'No petrol', 'No smoke', '48V 100Ah lithium', '4 hour charging', 'Made in Bihar'],
    },
    day: {
      eyebrow: 'One charge, one day',
      title: 'From 6 AM to the last row',
      lede: "Start the day with a full battery and keep cutting for about 8 hours. Plug it in at night and it's charged again in 4.",
    },
    who: {
      eyebrow: "Who it's for",
      title: 'Built for small farms',
      lede: 'We sell directly, with field demos, delivery and spare parts. No middlemen.',
      linkText: 'How buying works →',
      buyers: [
        { title: 'Farmers', text: 'Small and marginal farmers who want to harvest their own crop on time, without waiting for labour or a hired machine.' },
        { title: 'FPOs & cooperatives', text: 'Farmer groups buying for members. Ask us about bulk orders and a demo for your group.' },
        { title: 'Custom hiring centres', text: 'Rent the reaper out to farmers in your area during harvest season. Call us for bulk pricing.' },
      ],
    },
    story: {
      eyebrow: 'Made in Bihar',
      title: "A farmer's son's answer to harvest season",
      text: 'Biro Power was founded in Patna in 2021 by Rajnish Kumar, the son of a farmer in Bihar. Byjo is the machine he set out to build for small farms: simple to run and free of fuel.',
      linkText: 'Meet the team →',
      facts: [
        { value: '2021', label: 'Founded in Patna, Bihar' },
        { value: '15 Aug 2026', label: 'Invited to Rashtrapati Bhavan\'s "At Home" reception' },
        { value: '1 of 5', label: 'Startups from across India at the reception' },
      ],
    },
  },

  reaper: {
    hero: {
      flag: 'Now selling',
      eyebrow: 'The Reaper',
      title: 'Byjo Harvester Reaper',
      lede: "A walk-behind, multi-row crop reaper powered by a lithium battery. Built for the small farmer's field: light enough to push, strong enough to cut all day.",
    },
    parts: {
      eyebrow: 'Know the machine',
      title: 'Tap a part to learn more',
      lede: 'A quick tour of the Byjo Harvester Reaper, from the crop dividers at the front to the handle at the back.',
      items: [
        { title: 'Four crop dividers', text: 'Pointed dividers separate the rows and guide the standing crop into the cutter, so several rows are cut in one pass.' },
        { title: 'Chain-driven cutter', text: 'A chain-driven cutting mechanism behind the dividers cuts the stalks as you walk forward.' },
        { title: 'Electric drive', text: 'The main body carries the electric drive, powered by a 48V 100Ah lithium battery. No engine, no fuel tank.' },
        { title: 'Treaded field tyres', text: 'Large treaded tyres keep grip on soft and uneven field soil.' },
        { title: 'Push handle', text: 'A tall push handle with rubber grips lets one person steer the reaper while walking behind it.' },
      ],
    },
    specs: {
      eyebrow: 'Specifications',
      title: "What's inside",
      lede: 'More details such as cutting width and weight are shared on request.',
    },
  },

  whyBattery: {
    hero: {
      eyebrow: 'Why battery',
      title: 'Runs on electricity,',
      titleAccent: 'not fuel',
      lede: 'Most walk-behind reapers run on small petrol or diesel engines. Byjo runs on electricity. Charge it overnight and cut all day.',
      batteryBig: '8 hr',
      batteryLabel: 'on one charge',
      chips: [
        { value: '48V', label: '100Ah' },
        { value: '4 hr', label: 'charge' },
        { value: '0 L', label: 'fuel' },
      ],
    },
    benefits: {
      eyebrow: 'Benefits',
      title: 'What changes with a battery',
      items: [
        { title: 'A full day on one charge', text: "8 hours of run time from the 48V 100Ah lithium pack. Charge for 4 hours and it's ready again." },
        { title: 'No fuel to buy or carry', text: 'No trips to the pump and no fuel cans in the field. The reaper charges from electricity.' },
        { title: 'Quiet and clean', text: 'An electric drive means no exhaust fumes and far less noise while you work.' },
        { title: 'Less to maintain', text: 'No engine oil, spark plug or carburettor to service, so there are fewer parts to wear out.' },
      ],
    },
    compare: {
      eyebrow: 'Side by side',
      title: 'Byjo battery reaper vs engine reaper',
      lede: 'A simple comparison with a typical petrol or diesel walk-behind reaper.',
      colA: 'Byjo battery',
      colB: 'Engine reaper',
      rows: [
        { feature: 'Runs on', a: 'Lithium battery', b: 'Petrol or diesel' },
        { feature: 'Exhaust fumes', a: 'None', b: 'Yes' },
        { feature: 'Engine oil & spark plug', a: 'Not needed', b: 'Regular service' },
        { feature: 'Noise', a: 'Low', b: 'Engine noise' },
      ],
    },
    care: {
      eyebrow: 'Battery care',
      title: 'Good habits for a long battery life',
      lede: 'Simple things that keep the lithium battery healthy, season after season.',
      items: [
        { title: 'Charge after each day', text: 'Plug in at the end of the day so the battery is full for the next morning.' },
        { title: 'Keep it dry and shaded', text: 'Park and charge the reaper under a roof, away from rain and strong afternoon sun.' },
        { title: 'Use the right charger', text: 'Charge only with the charger meant for the Byjo battery.' },
        { title: 'Call us for service', text: 'If the run time drops or something feels wrong, call our team for a check-up and spare parts.' },
      ],
    },
  },

  howToBuy: {
    hero: {
      eyebrow: 'How to buy',
      title: 'From first call',
      titleAccent: 'to your field',
      lede: 'We deal with farmers, FPOs and custom hiring centres directly. No middlemen.',
    },
    services: {
      label: 'Every Byjo comes with',
      items: ['Field demo before you buy', 'Delivery of the reaper', 'Walkthrough of charging and safe use', 'Spare parts and service from Bihar'],
    },
    steps: {
      eyebrow: 'Four steps',
      title: 'How buying works',
      items: [
        { title: 'Call for the price', text: "Tell us your district, crop and land size. We'll share the price and answer your questions." },
        { title: 'See it in a field', text: 'Book a demo and watch the Byjo reaper cut before you decide.' },
        { title: 'Order and delivery', text: 'Place your order and we deliver the reaper, with a walkthrough of charging and safe use.' },
        { title: 'Spare parts & service', text: 'Spare parts and service come from our team in Bihar, close to the farms we build for.' },
      ],
    },
    ready: {
      eyebrow: 'Before you call',
      title: 'Keep this ready',
      items: ['Your district and village', 'Crops you grow', 'Land size in acres or bigha', 'Whether you are a farmer, FPO or custom hiring centre'],
    },
  },

  about: {
    hero: {
      eyebrow: 'Who makes Byjo',
      title: "Built by a farmer's son,",
      titleAccent: 'in Bihar',
      lede: 'Biro Power Private Limited designs, builds and supports the Byjo Harvester Reaper from Patna, Bihar.',
    },
    recognition: {
      date: '15 August 2026 · Independence Day',
      title: 'Rashtrapati Bhavan',
      text: 'Biro Power was one of five startups from across India invited to the President\'s "At Home" reception.',
      foot: 'Represented by co-founder Maya Ramsamujh Verma',
    },
    story: {
      eyebrow: 'Our story',
      title: 'Why we build it',
      big: 'Rajnish Kumar grew up the son of a farmer in Bihar. He started Biro Power to build a harvesting machine that small and marginal farmers could actually afford, run and maintain.',
      text: 'Founded in 2021 and headquartered in Patna, Biro Power makes one product, the Byjo Harvester Reaper: designed, built and supported in Bihar.',
    },
    mission: {
      eyebrow: 'Mission',
      text: 'Put a clean, battery-powered harvester within reach of the smallholder: the farmer working one or two acres, not a hundred.',
      figures: [
        { value: '10000', suffix: '+', label: 'Villages targeted' },
        { value: '1', suffix: 'M', label: 'Farmers by 2030' },
      ],
    },
    team: {
      eyebrow: 'Leadership',
      title: 'The people behind Byjo',
      people: [
        {
          name: 'Rajnish Kumar',
          role: 'Founder & CEO',
          photo: '/images/founder-rajnish-kumar.webp',
          bio: "Rajnish grew up the son of a farmer in Bihar and saw first-hand how hard harvest season is for families working a few acres. That is the problem he set out to solve with Biro Power.\n\nAn alumnus of the Indian Institute of Management Kashipur with 14 years of industry experience, he has led Biro Power since 2021, taking the Byjo reaper from idea to a machine built and sold in Bihar.",
          highlights: ['IIM Kashipur alumnus', '14 years in industry', "Farmer's son from Bihar"],
        },
        {
          name: 'Maya Ramsamujh Verma',
          role: 'Co-Founder & Director',
          photo: '/images/founder-maya-verma.webp',
          bio: 'Maya co-founded Biro Power and helps steer the company as a director, building the partnerships that take the Byjo reaper from the workshop to farmers, FPOs and institutions.\n\nOn 15 August 2026, on the occasion of Independence Day, she represented Biro Power at the President\'s "At Home" reception at Rashtrapati Bhavan, where Biro was one of five startups invited from across India.',
          highlights: ['Co-founder & director', 'Rashtrapati Bhavan "At Home" 2026', 'Represents Biro nationally'],
        },
      ],
    },
  },

  faq: {
    hero: {
      eyebrow: 'FAQ',
      title: 'Common',
      titleAccent: 'questions',
      lede: "Can't find your answer? Call or WhatsApp us and we'll help.",
    },
    // Use {phone} in an answer to insert the phone number as a link.
    items: [
      { q: 'How long does the Byjo reaper run on one charge?', a: 'About 8 hours of run time on a full charge of its 48V 100Ah lithium battery.' },
      { q: 'How long does it take to charge?', a: 'A full charge takes about 4 hours, so you can charge it overnight and work the next day.' },
      { q: 'Does it need petrol or diesel?', a: 'No. The Byjo reaper runs entirely on its lithium battery. No fuel, no engine oil and no exhaust fumes.' },
      { q: 'What is the price?', a: 'The price is shared on request. Call us on {phone} with your district and land size.' },
      { q: 'Can I see it working before I buy?', a: 'Yes. Call us to book a field demo.' },
      { q: 'Do you sell to FPOs and custom hiring centres?', a: 'Yes. Call us for bulk orders for FPOs, cooperatives and custom hiring centres.' },
      { q: 'Do you provide delivery and spare parts?', a: 'Yes. We deliver the reaper and supply spare parts and service from our team in Bihar.' },
      { q: 'Do you have dealers?', a: 'Not yet. We sell directly for now and plan to appoint dealers in the future. Call us if you are interested.' },
      { q: 'Who makes it?', a: 'Biro Power Private Limited, based in Patna, Bihar. The Byjo reaper is designed and built in Bihar.' },
    ],
  },

  contact: {
    hero: {
      eyebrow: 'Contact',
      title: 'Get the price or',
      titleAccent: 'book a field demo',
      lede: 'Call us, WhatsApp us, or fill the short form below. Tell us your district, crop and land size.',
      formButton: 'Fill the enquiry form ↓',
    },
    form: {
      title: 'Send us your details',
      subtitle: "We'll call you back with the price or to fix a field demo.",
    },
    cards: {
      phoneNote: 'For price, field demos, delivery and spare parts',
      whatsappNote: 'Send us a message with your questions or photos',
      emailNote: 'For documents, quotes and bulk orders',
      addressLabel: 'Registered address',
    },
  },

  blog: {
    hero: {
      eyebrow: 'Blog',
      title: 'News & guides',
      titleAccent: 'from the field',
      lede: 'Harvest tips, battery care, field demos and news from Biro Power.',
    },
    empty: 'No posts yet. Check back soon.',
  },

  seo: {
    global: {
      siteUrl: 'https://biropower.in',
      siteName: 'Byjo by Biro Power',
      defaultOgImage: REAPER_IMAGE,
      gscVerification: '',
      gaId: '',
    },
    pages: {
      home: {
        title: 'Byjo Battery Harvester Reaper | Biro Power, Bihar',
        description: 'Byjo battery harvester reaper by Biro Power: 48V 100Ah lithium, 8 hr run time, 4 hr charging. No petrol, no smoke. Made in Bihar for small farms.',
        ogImage: '',
        noindex: false,
      },
      reaper: {
        title: 'Byjo Harvester Reaper Specs: 48V Lithium, 8 hr Run',
        description: 'Byjo Harvester Reaper specs: 48V 100Ah lithium battery, 8 hours run time, 4 hours charging, walk-behind multi-row crop reaper. Price on request.',
        ogImage: '',
        noindex: false,
      },
      whyBattery: {
        title: 'Battery vs Petrol Reaper: Why Choose Byjo | Biro Power',
        description: 'Why a battery reaper? Byjo runs 8 hours on one lithium charge with no petrol, no exhaust fumes and no engine servicing. Compare battery and engine reapers.',
        ogImage: '',
        noindex: false,
      },
      howToBuy: {
        title: 'How to Buy the Byjo Battery Reaper | Biro Power',
        description: 'Buy the Byjo battery reaper: call for the price, book a field demo, get delivery, plus spare parts and service from our team in Bihar.',
        ogImage: '',
        noindex: false,
      },
      about: {
        title: 'About Biro Power: Makers of the Byjo Reaper, Patna',
        description: 'Biro Power Private Limited, Patna, Bihar, makes the Byjo battery harvester reaper. Founded in 2021 by Rajnish Kumar, son of a farmer and IIM Kashipur alumnus.',
        ogImage: '',
        noindex: false,
      },
      faq: {
        title: 'Byjo Battery Reaper FAQ: Run Time, Charging, Price',
        description: 'Byjo battery reaper questions answered: 8 hour run time, 4 hour charging, no petrol, price on request, field demos, delivery and spare parts.',
        ogImage: '',
        noindex: false,
      },
      blog: {
        title: 'Blog: Harvest Tips & Battery Reaper News | Byjo',
        description: 'Guides for small farmers in Bihar: harvesting with a battery reaper, battery care, field demos and news from Biro Power, makers of the Byjo reaper.',
        ogImage: '',
        noindex: false,
      },
      contact: {
        title: 'Contact Biro Power: Reaper Price & Field Demo',
        description: 'Call Biro Power for the Byjo battery reaper price, a field demo, delivery, spare parts or FPO bulk orders. Patna, Bihar.',
        ogImage: '',
        noindex: false,
      },
    },
  },
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Saved edits over the defaults: objects merge key by key, lists and plain values replace. */
export function mergeContent(base, over) {
  if (!isObj(over)) return base;
  const out = { ...base };
  for (const [k, v] of Object.entries(over)) {
    if (v === undefined || v === null) continue;
    out[k] = isObj(v) && isObj(base?.[k]) ? mergeContent(base[k], v) : v;
  }
  return out;
}

/** Helpers derived from business details. */
export function businessLinks(b) {
  const digits = String(b.phone || '').replace(/[^\d+]/g, '');
  return {
    phoneHref: `tel:${digits}`,
    whatsappHref: `https://wa.me/${String(b.whatsapp || '').replace(/\D/g, '')}?text=${encodeURIComponent(b.whatsappMessage || '')}`,
    whatsappNumber: String(b.whatsapp || '').replace(/\D/g, ''),
    mapsHref: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address || '')}`,
  };
}
