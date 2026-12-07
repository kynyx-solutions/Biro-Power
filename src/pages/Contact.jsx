import usePageMeta from '../hooks/usePageMeta';
import ContactForm from '../components/ContactForm';
import { HeroCallCard, PageHero } from '../components/common';
import { ADDRESS, EMAIL, PHONE_HREF, PHONE_LABEL, WHATSAPP_HREF } from '../data/site';

export default function Contact() {
  usePageMeta(
    'Contact Biro Power: Byjo Reaper Price & Field Demo | Patna, Bihar',
    'Call Biro Power for the Byjo battery reaper price, a field demo, delivery, spare parts or FPO bulk orders. Phone +91 79030 85163. Patna, Bihar.'
  );

  return (
    <>
      <PageHero
        eyebrow="Contact"
        title={<>Get the price or<br /><span>book a field demo</span></>}
        lede="Call us, WhatsApp us, or fill the short form below. Tell us your district, crop and land size."
        visual={<HeroCallCard />}
      >
        <div className="cta-row" style={{ marginTop: 28 }}>
          <a className="btn btn-glass" href="#enquiry">Fill the enquiry form ↓</a>
        </div>
      </PageHero>

      <section className="light" id="enquiry" aria-label="Enquiry form and contact details">
        <div className="wrap contact-layout">
          <div className="reveal"><ContactForm /></div>

          <div className="contact-cards contact-side stagger">
            <a className="contact-card" href={PHONE_HREF}>
              <small>Phone</small>
              <b>{PHONE_LABEL}</b>
              <span>For price, field demos, delivery and spare parts</span>
            </a>
            <a className="contact-card" href={WHATSAPP_HREF} target="_blank" rel="noopener noreferrer">
              <small>WhatsApp</small>
              <b>{PHONE_LABEL}</b>
              <span>Send us a message with your questions or photos</span>
            </a>
            <a className="contact-card" href={`mailto:${EMAIL}`}>
              <small>Email</small>
              <b>{EMAIL}</b>
              <span>For documents, quotes and bulk orders</span>
            </a>
            <a
              className="contact-card"
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ADDRESS)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <small>Registered address</small>
              <b>Patna, Bihar</b>
              <span>{ADDRESS}</span>
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
