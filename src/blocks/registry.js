import * as B from './builtins';
import * as G from './generic';

/** Block type → component. Built-in types match src/content/blocks.js. */
export const BUILTIN_COMPONENTS = {
  'home-hero': B.HomeHero, 'home-day': B.HomeDay, 'home-who': B.HomeWho, 'home-story': B.HomeStory,
  'reaper-hero': B.ReaperHero, 'reaper-parts': B.ReaperParts, 'reaper-specs': B.ReaperSpecs,
  'why-hero': B.WhyHero, 'why-benefits': B.WhyBenefits, 'why-compare': B.WhyCompare, 'why-care': B.WhyCare,
  'buy-hero': B.BuyHero, 'buy-steps': B.BuySteps, 'buy-ready': B.BuyReady,
  'about-hero': B.AboutHero, 'about-story': B.AboutStory, 'about-team': B.AboutTeam,
  'faq-hero': B.FaqHero, 'faq-list': B.FaqList,
  'contact-hero': B.ContactHero, 'contact-main': B.ContactMain,
  'blog-hero': B.BlogHero, 'blog-list': B.BlogList,
  cta: B.CtaBlock,
};

export const GENERIC_COMPONENTS = {
  pageHeading: G.PageHeading, richText: G.RichText, imageText: G.ImageText, cards: G.Cards, stats: G.Stats,
  faq: G.Faq, video: G.Video, gallery: G.Gallery, ctaCustom: G.Cta, spacer: G.Spacer, html: G.Html,
};
