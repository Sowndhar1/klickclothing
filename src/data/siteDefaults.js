import klickLogo from '../assets/klick-logo.png';
import { IMG_ASSETS, KLICK_CATALOG } from './catalog';

export const DEFAULT_SITE_CONFIG = {
  brand: {
    wordmark: 'Klikclothing',
    logo: klickLogo,
    footerCopy:
      'Architectural streetwear and modular seasonal silhouettes. Styled head to toe with zero visual noise.',
    copyright: '© 2026 Klikclothing. All rights reserved.',
    footerNote: 'Local shortlist preview · No live checkout',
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
      '240 GSM oversized acid-wash tees, mineral-dyed men’s & women’s drops, and custom Tiruppur streetwear — engineered to drape effortlessly from studio mornings to late night sessions.',
    heroPrimaryCta: 'Explore Looks',
    heroSecondaryCta: 'Browse Products',
    watermark: 'KLIKCLOTHING',
    triptychKicker: 'CURATED OUTFIT EDITS',
    triptychTitle: 'Fresh fits for your next rotation.',
    productsKicker: 'OUR PRODUCTS · MEN, WOMEN & CUSTOM TEES',
    productsTitle: 'Shop the Collection.',
    splitLeft: {
      kicker: 'INTERACTIVE 3D LOOKBOOK',
      title: 'Try the Look.',
      desc: 'Rotate curated men’s & women’s silhouettes in 3D, tap numbered pins on every piece, and save full outfit bundles at 10% off in ₹ INR.',
      cta: 'Open Lookbook',
      image: IMG_ASSETS.relaxAcidWashTee,
    },
    splitRight: {
      kicker: 'ABOUT KLIKCLOTHING · TIRUPPUR',
      title: 'Clothing that moves with your style.',
      desc: 'Explore our Tiruppur-based retail clothing, custom T-shirts, wholesale supply, and garment job-work capabilities.',
      cta: 'Explore About Us',
      image: IMG_ASSETS.womenSageMmTee,
    },
  },
  about: {
    kicker: 'ABOUT KLIKCLOTHING · TIRUPPUR',
    title: 'Clothing that moves with your style.',
    lead: 'Klikclothing is a Tiruppur-based clothing and garment business bringing together everyday fashion, custom apparel, wholesale supply and garment job-work enquiries. Our aim is to make it easier for individual customers and business buyers to find clothing solutions that match their needs.',
    pills: ['Wholesale', 'Retail', 'Kids Collection', 'Custom T-Shirts', 'Garment Job Work'],
    whoKicker: '01 · WHO WE ARE',
    whoTitle: 'Who We Are',
    whoCopy:
      'Rooted in Tiruppur, a place known for its textile and knitwear industry, Klikclothing works across retail clothing and garment-related business requirements. We serve customers looking for individual pieces as well as retailers, resellers and businesses enquiring about bulk quantities and customised orders.',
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
        desc: '240 GSM oversized mineral & acid-wash drops built for everyday retail and wholesale.',
      },
      {
        code: '02',
        tag: 'WOMEN · COLLECTION',
        title: 'Women’s Apparel',
        desc: 'Acid-wash tees, relaxed co-ord drapes, and everyday essentials for single & bulk orders.',
      },
      {
        code: '03',
        tag: 'KIDS · ACID & GRAPHIC',
        title: 'Kids Collection',
        desc: 'Soft combed-cotton junior acid-wash tees and playful graphic drops sized for ages 4–14.',
      },
      {
        code: '04',
        tag: 'MADE TO SPEC',
        title: 'Custom T-Shirts',
        desc: 'Personalised T-shirt studio & enquiries using your artwork, photograph, logo or design idea.',
      },
      {
        code: '05',
        tag: 'B2B SUPPLY',
        title: 'Wholesale & Bulk Orders',
        desc: 'Garment quantity enquiries for retailers, resellers, schools, teams and business buyers.',
      },
      {
        code: '06',
        tag: 'PRODUCTION & RETAIL',
        title: 'Job Work & Direct Shop',
        desc: 'Discuss custom garment job work by GSM and print spec, or shop single drops directly online.',
      },
    ],
    mission:
      'Our mission is to connect customers and businesses with practical clothing and garment solutions, while making the ordering process clear, approachable and convenient.',
    vision:
      'We aim to grow Klikclothing as a recognised clothing name from Tiruppur for everyday apparel, customisation and dependable business relationships with customers, retailers and garment buyers.',
    values: [
      {
        code: '01 · SERVICE',
        title: 'Customer-focused service',
        desc: 'We listen to the requirement and help customers identify the right product or service enquiry.',
      },
      {
        code: '02 · CLARITY',
        title: 'Clear communication',
        desc: 'We discuss product details, sizes, quantities, pricing and timelines before an order is confirmed.',
      },
      {
        code: '03 · RANGE',
        title: 'Product choice',
        desc: 'We offer clothing options across everyday T-shirts, acid-wash styles and women’s leggings.',
      },
      {
        code: '04 · PARTNERSHIP',
        title: 'Business relationships',
        desc: 'We welcome enquiries from retailers, resellers, organisations and buyers looking for garment orders.',
      },
    ],
    workflowCopy1:
      'For a custom or bulk enquiry, share the product reference or design, required quantity, size breakdown, fabric or GSM preference, delivery location and expected timeline. We will review the details and confirm availability, feasibility, quotation and production or delivery timelines before accepting the order.',
    workflowCopy2:
      'For retail purchases, browse the shop to see the products currently listed online.',
    briefFields: [
      'Product reference or design',
      'Required quantity',
      'Size breakdown',
      'Fabric or GSM preference',
      'Delivery location',
      'Expected timeline',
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
        'Thank you for considering Klikclothing. We look forward to hearing about your clothing or garment requirements.',
    },
  },
  catalog: structuredClone(KLICK_CATALOG),
};
