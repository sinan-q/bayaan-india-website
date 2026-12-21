// ─────────────────────────────────────────────────────────────────────────────
// Business details used across the site (header, footer, contact, schema).
// TODO(before launch): every value marked PLACEHOLDER is made up and must be
// replaced with Bayaan India's real details.
// ─────────────────────────────────────────────────────────────────────────────

export const site = {
  name: 'Bayaan India',
  legalName: 'Bayaan India', // TODO: add registered name once registration is complete
  url: 'https://bayaan.co.in',
  tagline: 'Advertising & Marketing Agency in Calicut',

  phone: '+91 98470 12345', // PLACEHOLDER
  phoneHref: 'tel:+919847012345', // PLACEHOLDER
  whatsapp: '919847012345', // PLACEHOLDER – digits only, with country code
  email: 'hello@bayaan.co.in', // PLACEHOLDER – confirm the inbox exists
  replyTime: 'one working day', // PLACEHOLDER – brief leaves this to Hisham

  address: {
    // PLACEHOLDER address
    street: '2nd Floor, Sample Arcade, Mavoor Road',
    locality: 'Kozhikode',
    region: 'Kerala',
    postalCode: '673004',
    country: 'IN',
  },
  geo: { lat: 11.2588, lng: 75.7804 }, // PLACEHOLDER – approximate Kozhikode centre
  hours: [
    // PLACEHOLDER opening hours
    { days: 'Monday – Saturday', time: '9:30 am – 6:30 pm', schema: 'Mo-Sa 09:30-18:30' },
  ],

  social: {
    // PLACEHOLDER – replace with real accounts, delete any network not used
    instagram: 'https://www.instagram.com/',
    facebook: 'https://www.facebook.com/',
    linkedin: 'https://www.linkedin.com/',
    youtube: 'https://www.youtube.com/',
  },
} as const;

export const whatsappLink = (text = 'Hi Bayaan India, I would like to discuss a project.') =>
  `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(text)}`;

export const nav = [
  { label: 'Home', href: '/' },
  { label: 'Services', href: '/services/' },
  { label: 'Portfolio', href: '/portfolio/' },
  { label: 'About', href: '/about-us/' },
  { label: 'Contact', href: '/contact-us/' },
  // Blog joins the menu in phase 3.
];
