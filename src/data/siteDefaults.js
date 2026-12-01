import klickLogo from '../assets/klick-logo.png';
import { IMG_ASSETS, KLICK_CATALOG } from './catalog';

export const DEFAULT_SITE_CONFIG = {
  brand: {
    wordmark: 'Klikclothing',
    logo: klickLogo,
    footerCopy:
      'Tiruppur-knit streetwear, acid-wash tees & custom apparel.',
    copyright: '© 2026 Klikclothing. All rights reserved.',
    footerNote: 'Tiruppur · Ready Retail & Bulk',
    phones: ['+91 86674 88669', '+91 80983 10799'],
    shortAddress: '8/A, Nesavalar Colony, Tiruppur',
  },
  nav: {
    homeLabel: 'Home',
    runwayLabel: 'Looks',
    collectionLabel: 'Collection',
    aboutLabel: 'About',
    adminLabel: 'Admin',
  },
  runway: {
    title: 'Try the Look.',
    subtitle: 'Eight curated men’s & women’s looks from Klikclothing. Tap a pin to see the piece.',
    autoplaySpeedMs: 5000,
    bundleDiscountPct: 10,
  },
  landing: {
    heroKicker: '01 / SEASONAL ARCHIVE · 2026',
    heroTitleLine1: 'GEAR UP EVERY SEASON.',
    heroTitleLine2: 'STYLE WITHOUT NOISE.',
    heroSub:
      '240 GSM acid-wash tees, mineral-dyed drops & custom Tiruppur streetwear.',
    heroPrimaryCta: 'Explore Looks',
    heroSecondaryCta: 'Browse Products',
    watermark: 'KLIKCLOTHING',
    triptychKicker: 'CURATED OUTFIT EDITS',
    triptychTitle: 'Fresh fits for your next rotation.',
    productsKicker: 'MEN · WOMEN · KIDS · CUSTOM',
    productsTitle: 'Shop the Collection.',
    splitLeft: {
      kicker: 'INTERACTIVE 3D LOOKBOOK',
      title: 'Try the Look.',
      desc: 'Rotate curated looks in 3D, tap any piece, and bundle at 10% off.',
      cta: 'Open Lookbook',
      image: IMG_ASSETS.relaxAcidWashTee,
    },
    splitRight: {
      kicker: 'KLIKCLOTHING · TIRUPPUR',
      title: 'Clothing that moves with your style.',
      desc: 'Tiruppur retail drops, custom T-shirts, wholesale & job work.',
      cta: 'Explore About Us',
      image: IMG_ASSETS.womenCharcoalTee,
    },
  },
  about: {
    kicker: 'KLIKCLOTHING · TIRUPPUR',
    title: 'Clothing that moves with your style.',
    lead: 'Tiruppur knitwear for Men, Women & Kids — ready retail, custom prints, and factory bulk.',
    pills: ['Wholesale', 'Retail', 'Kids Drop', 'Custom Tees', 'Job Work'],
    whoKicker: '01 · WHO WE ARE',
    whoTitle: 'Rooted in Tiruppur.',
    whoCopy:
      'Knitted and washed in India’s garment hub for single shoppers, boutiques, and B2B bulk buyers.',
    whoFacts: [
      { label: 'Base', value: 'Tiruppur, Tamil Nadu' },
      { label: 'Buyers', value: 'Retail, Resellers & B2B' },
      { label: 'Customisation', value: 'Artwork, Logos & Job Work' },
      { label: 'Direct Line', value: '+91 86674 88669' },
    ],
    offerings: [
      {
        code: '01',
        tag: 'MEN · ACID-WASH',
        title: 'Men’s T-Shirts',
        desc: '240 GSM oversized mineral & acid-wash tees.',
      },
      {
        code: '02',
        tag: 'WOMEN · COLLECTION',
        title: 'Women’s Apparel',
        desc: 'Acid-wash tees, relaxed drapes & co-ord essentials.',
      },
      {
        code: '03',
        tag: 'KIDS · AGES 4–14Y',
        title: 'Kids Collection',
        desc: 'Soft combed-cotton junior acid & graphic tees.',
      },
      {
        code: '04',
        tag: 'MADE TO SPEC',
        title: 'Custom T-Shirts',
        desc: 'Upload your logo or artwork with live tee preview.',
      },
      {
        code: '05',
        tag: 'B2B SUPPLY',
        title: 'Wholesale & Bulk Orders',
        desc: 'Factory-direct tier pricing for stores, teams & schools.',
      },
      {
        code: '06',
        tag: 'PRODUCTION & RETAIL',
        title: 'Job Work & Direct Shop',
        desc: 'Custom GSM garment job work or single retail pieces.',
      },
    ],
    mission:
      'Practical Tiruppur apparel for single shoppers and bulk partners — clear, direct, and dependable.',
    vision:
      'Bringing Tiruppur craft to everyday wardrobes and retail racks across India.',
    values: [
      {
        code: '01 · SERVICE',
        title: 'Customer-first guidance',
        desc: 'Matching each retail or bulk buyer to the right fit and fabric.',
      },
      {
        code: '02 · CLARITY',
        title: 'Upfront specs & pricing',
        desc: 'Clear GSM, sizing, quotes, and timelines before production.',
      },
      {
        code: '03 · RANGE',
        title: 'Men, Women & Kids range',
        desc: 'Acid-wash staples, junior drops, and custom blanks under one roof.',
      },
      {
        code: '04 · PARTNERSHIP',
        title: 'Direct mill relationships',
        desc: 'Built for repeat boutique, team, and reseller orders.',
      },
    ],
    workflowCopy1:
      'Send design, size mix & GSM — we confirm availability, pricing & dispatch timeline.',
    workflowCopy2:
      'Browse the ready retail drop online anytime.',
    briefFields: [
      'Design / ref',
      'Quantity',
      'Size breakdown',
      'GSM preference',
      'Delivery city',
      'Target date',
    ],
    findUs: {
      kicker: 'FIND US IN TIRUPPUR',
      title: 'Klikclothing',
      tags: 'Wholesale · Retail · Custom T-Shirts · Garment Job Work',
      addressLines: [
        '8/A, Nesavalar Colony,',
        'Tiruppur – Uthukuli,',
        'Tamil Nadu – 638752, India',
      ],
      closingNote:
        'Visit our Tiruppur desk or call anytime for retail & bulk enquiries.',
    },
  },
  catalog: structuredClone(KLICK_CATALOG),
};
