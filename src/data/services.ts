// Copy for the services hub and the six service pages.
// Layout follows the brief: intro, what we do, process, who it is for, our work,
// why Bayaan India, FAQs, call to action. Items marked TODO need facts only
// Bayaan India holds (numbers, years, proof) before launch.

export type ServiceIcon = 'pen-tool' | 'megaphone' | 'clapperboard' | 'building-2' | 'signpost' | 'code-xml';

export interface Service {
  slug: string;
  name: string;
  icon: ServiceIcon; // shown on the home page cards
  short: string; // one line, used on cards
  title: string; // <title>
  description: string; // meta description
  h1: string;
  keyword: string;
  accent: 'yellow' | 'purple';
  intro: string[];
  deliverables: { name: string; text: string }[];
  process: { name: string; text: string }[];
  audience: { name: string; text: string }[];
  work: string[]; // portfolio slugs
  workNote?: string;
  why: { name: string; text: string }[];
  faqs: { q: string; a: string }[];
  extra?: { heading: string; body: string[] };
  cta: string;
}

const standardProcess = (create: string, deliver: string) => [
  { name: 'Brief', text: 'We meet, by phone or at our Kozhikode office, to understand your business, your customer and what success looks like in numbers.' },
  { name: 'Plan', text: 'You receive a written plan with scope, timeline and a fixed quote. Nothing starts until you have approved it.' },
  { name: 'Create', text: create },
  { name: 'Refine', text: 'You review each stage and we revise until it is right. Every round of feedback is captured in one shared document.' },
  { name: 'Deliver', text: deliver },
];

export const services: Service[] = [
  {
    slug: 'branding',
    name: 'Logo & Brand Identity',
    icon: 'pen-tool',
    short: 'Logos, brand guidelines and identity systems that make you look established.',
    title: 'Logo & Brand Identity Design in Calicut | Bayaan',
    description: 'Logos, brand guidelines and visual identity systems that make your business look credible and stay consistent across every channel.',
    h1: 'Logo and Brand Identity Design',
    keyword: 'logo design Calicut',
    accent: 'yellow',
    intro: [
      'Bayaan India is a logo design and brand identity studio in Calicut that helps businesses look as good as the work they do. We design the mark, the colours, the type and the rules that hold them together.',
      'Our clients are founders launching something new, family businesses ready for a modern face, and established names that have outgrown an old logo.',
    ],
    deliverables: [
      { name: 'Logo design', text: 'A primary mark, a compact icon and variations for light and dark backgrounds.' },
      { name: 'Colour and typography', text: 'A palette and type system chosen for screens, print and signage.' },
      { name: 'Brand guidelines', text: 'A clear rulebook so every designer and printer uses your brand the same way.' },
      { name: 'Stationery and collateral', text: 'Visiting cards, letterheads, ID cards, envelopes and presentation templates.' },
      { name: 'Brand applications', text: 'Uniforms, packaging, vehicle branding, signage and merchandise mock-ups.' },
      { name: 'Patterns and graphic language', text: 'Supporting shapes and patterns that make your brand recognisable even without the logo.' },
    ],
    process: standardProcess(
      'We explore several directions, then develop the strongest one into a complete identity, tested on real applications such as signage, social posts and packaging.',
      'You receive every file in vector and web formats, plus brand guidelines your team and suppliers can follow.',
    ),
    audience: [
      { name: 'New businesses', text: 'need a professional identity from day one, before the first signboard is printed.' },
      { name: 'Growing companies', text: 'need a refresh that keeps the goodwill of the old logo while looking current.' },
      { name: 'Institutions and clinics', text: 'need a trustworthy system that works across departments, uniforms and buildings.' },
    ],
    work: ['snoozy', 'avp-ayush'],
    why: [
      { name: 'Built to be used', text: 'Every identity is tested on real applications such as uniforms, packaging and hoardings before you sign off, so nothing breaks in the real world.' },
      { name: 'Strategy before style', text: 'Each logo carries an idea you can explain, like Snoozy’s cloud made from a mattress and a knot.' },
      { name: 'One team beyond the logo', text: 'The same team can take your new identity into packaging, video, outdoor and digital campaigns.' },
    ],
    faqs: [
      { q: 'How long does a brand identity take?', a: 'A logo usually takes two to three weeks. A complete identity with guidelines and applications takes four to six weeks, depending on how quickly feedback comes back.' },
      { q: 'How many logo options will I see?', a: 'We present two to three distinct directions with the thinking behind each, then refine your chosen direction until it is final.' },
      { q: 'Will I own the final logo?', a: 'Yes. Once the project is paid in full, you own the final artwork and receive all source files, including vector formats for print and signage.' },
      { q: 'Can you refresh our existing logo instead?', a: 'Yes. Many clients need an evolution, not a replacement. We keep what customers already recognise and fix what holds the brand back.' },
    ],
    cta: 'Ready for an identity that looks as established as your business? Tell us about your brand and we will send a plan and quote.',
  },
  {
    slug: 'digital-marketing',
    name: 'Digital Marketing',
    icon: 'megaphone',
    short: 'Social media, Meta and Google ads and SEO built around enquiries, not likes.',
    title: 'Digital Marketing Agency in Calicut | Bayaan India',
    description: 'Social media, Meta and Google ads, SEO and lead generation campaigns built around enquiries, not likes.',
    h1: 'Digital Marketing and Lead Generation',
    keyword: 'digital marketing agency Calicut',
    accent: 'purple',
    intro: [
      'Bayaan India is a digital marketing agency in Calicut that measures success in enquiries, calls and sales. We plan your content, run your ads and report results in plain language.',
      'We work with clinics, restaurants, retailers, travel agencies and real estate firms across Kerala and India that want marketing they can count.',
    ],
    deliverables: [
      { name: 'Social media management', text: 'Monthly content calendars, designed posts, reels and community replies.' },
      { name: 'Meta ads', text: 'Facebook and Instagram campaigns targeted by location, interest and intent.' },
      { name: 'Google ads', text: 'Search and display campaigns that reach people already looking for you.' },
      { name: 'SEO', text: 'Website and Google Business Profile improvements so you rank for local searches.' },
      { name: 'Lead generation funnels', text: 'Landing pages, forms and WhatsApp flows that turn clicks into enquiries.' },
      { name: 'Monthly reporting', text: 'A short report on leads, cost per lead and what we will change next month.' },
    ],
    process: standardProcess(
      'Our designers, editors and copywriters produce posts, reels and ad creatives, while our media team sets up tracking and campaigns.',
      'Campaigns go live, we optimise weekly and you receive a monthly report on leads, cost and next steps.',
    ),
    audience: [
      { name: 'Clinics and hospitals', text: 'need steady patient enquiries and a trustworthy presence on Instagram and Google.' },
      { name: 'Restaurants and cafés', text: 'need appetising content and offers that bring people through the door.' },
      { name: 'Real estate and travel', text: 'need qualified leads at a cost per lead that makes sense.' },
    ],
    work: ['social-creatives', 'nims-cafe'],
    workNote: 'Full digital campaign case studies with results are being prepared.', // TODO: replace once digital marketing works arrive
    why: [
      { name: 'Enquiries over vanity metrics', text: 'We report on leads, calls and cost per lead, not just followers and likes.' },
      { name: 'Creative in-house', text: 'Design, video and copy are produced by the same team that runs your ads, so campaigns launch faster.' },
      { name: 'Local understanding', text: 'We know how Kerala audiences respond, from Malayalam copy to festival timing like Onam and Vishu.' },
    ],
    faqs: [
      { q: 'What budget do I need for ads?', a: 'It depends on your goal and area. We recommend a starting ad budget in your written plan, separate from our management fee, so costs are always clear.' },
      { q: 'When will I see results?', a: 'Paid ads can bring enquiries within the first week. SEO and organic social media usually take three to six months to build steady results.' },
      { q: 'Do you create the content too?', a: 'Yes. Our team designs posts, writes captions and shoots and edits reels, so you do not need a separate content agency.' },
      { q: 'Will I have access to my ad accounts?', a: 'Always. Ads run from accounts you own, and you can see spending and results at any time.' },
    ],
    cta: 'Want marketing you can measure in enquiries? Tell us about your business and we will send a plan and quote.',
  },
  {
    slug: 'video-production',
    name: 'Video Production',
    icon: 'clapperboard',
    short: 'Ad films, corporate videos, product shoots and reels, planned, shot and edited.',
    title: 'Video Production & Ad Films in Calicut | Bayaan',
    description: 'Ad films, corporate videos, product shoots and reels, planned, shot and edited for you.',
    h1: 'Video Production and Ad Films',
    keyword: 'video production Calicut',
    accent: 'yellow',
    intro: [
      'Bayaan India offers video production in Calicut, from scripted reels to ad films and 3D walkthroughs. We handle the idea, the script, the shoot and the edit.',
      'Our videos are made for the places people actually watch: Instagram, YouTube, WhatsApp and the screen in your showroom.',
    ],
    deliverables: [
      { name: 'Ad films', text: 'Short commercials for social media, YouTube and cinema screens.' },
      { name: 'Scripted reels', text: 'Story-led reels that explain your offer in the first few seconds.' },
      { name: 'Corporate and brand videos', text: 'Your story, team and facilities presented with clarity.' },
      { name: 'Product and food shoots', text: 'Photography and video that make products look their best.' },
      { name: '3D walkthroughs', text: 'Architectural walkthroughs that let buyers see a project before it is built.' },
      { name: 'Motion graphics', text: 'Animated explainers and branded motion for ads and presentations.' },
    ],
    process: standardProcess(
      'We write the script, plan the shot list and locations, then shoot with our crew. Editing, colour, music and subtitles follow.',
      'You receive final videos in every format you need, from vertical reels to widescreen films.',
    ),
    audience: [
      { name: 'Brands launching a product', text: 'need an ad film or reel series that explains it in under a minute.' },
      { name: 'Builders and developers', text: 'need walkthroughs that sell villas and apartments before construction ends.' },
      { name: 'Clinics and service businesses', text: 'need reels that build trust and show the people behind the service.' },
    ],
    work: ['reels', 'avp-ayush'],
    why: [
      { name: 'Script first', text: 'Every video starts with a written script and storyboard you approve, so the shoot day has no surprises.' },
      { name: 'Made for each platform', text: 'We frame and edit separately for reels, YouTube and screens instead of cropping one video to fit.' },
      { name: 'Connected to campaigns', text: 'Our digital team can run your video as ads straight away and report on its results.' },
    ],
    faqs: [
      { q: 'How much does a video cost?', a: 'It depends on length, locations, cast and equipment. You receive a written quote after the brief, with no hidden costs on shoot day.' },
      { q: 'How long does production take?', a: 'A reel series can be ready in one to two weeks. Ad films and walkthroughs usually take three to six weeks from script to final edit.' },
      { q: 'Do you provide actors and locations?', a: 'Yes. We can arrange models, voice artists and locations, or shoot at your premises with your team.' },
      { q: 'Can you make videos in Malayalam?', a: 'Yes. We script, voice and subtitle in Malayalam, English and other languages depending on your audience.' },
    ],
    cta: 'Have a product, place or story to film? Tell us what you need and we will send a plan and quote.',
  },
  {
    slug: 'real-estate-marketing',
    name: 'Real Estate Marketing',
    icon: 'building-2',
    short: 'Project launches and lead generation for builders, brokers and landowners.',
    title: 'Real Estate Marketing Services in Kerala | Bayaan India',
    description: '360 marketing for builders, brokers and landowners: project launches, lead generation, outdoor and digital campaigns that sell faster.',
    h1: 'Real Estate Marketing for Builders, Brokers and Landowners',
    keyword: 'real estate marketing Kerala',
    accent: 'purple',
    intro: [
      'Bayaan India provides real estate marketing in Kerala for builders, brokers and landowners. We take a project from name and logo to brochure, walkthrough, hoardings and lead campaigns.',
      'Everything is planned around one number: qualified buyers who call, visit and book.',
    ],
    deliverables: [
      { name: 'Project branding', text: 'Name, logo and visual identity that position the project for the right buyer.' },
      { name: 'Sales brochures', text: 'Floor plans, pricing, amenities and location maps laid out to answer buyer questions.' },
      { name: '3D walkthroughs and renders', text: 'Visuals that sell units before construction is complete.' },
      { name: 'Launch campaigns', text: 'Hoardings, print, digital ads and launch events timed together.' },
      { name: 'Lead generation', text: 'Meta and Google campaigns, landing pages and WhatsApp follow-up for site visits.' },
      { name: 'NRI marketing', text: 'Campaigns that reach Malayali buyers in the Gulf and beyond.' },
    ],
    process: standardProcess(
      'We create the brand, brochure, renders and campaign assets, then set up landing pages and lead tracking before launch.',
      'The launch goes live across outdoor and digital, and you receive weekly lead reports with site-visit numbers.',
    ),
    audience: [
      { name: 'Builders and developers', text: 'need a launch that fills site visits for a new villa or apartment project.' },
      { name: 'Brokers', text: 'need a steady flow of buyer enquiries for multiple listings.' },
      { name: 'Landowners', text: 'need to reach serious buyers for plots or ready properties.' },
    ],
    extra: {
      heading: 'For brokers and landowners',
      body: [
        'Not every sale needs a full launch campaign. If you are a broker with several listings, or a landowner with a single plot, we can market your property to buyers through Bayaan India’s network and targeted ads.',
        'We photograph the property, write a clear listing, run local and NRI-focused campaigns and pass every enquiry to you the same day. You pay for the marketing you need, nothing more.', // TODO: confirm how the network offer works commercially
      ],
    },
    work: ['avp-ayush', 'luxeline'],
    why: [
      { name: 'Everything for a launch, in one place', text: 'Branding, brochure, walkthrough, hoardings and digital leads come from one team on one timeline.' },
      { name: 'Proven on complex projects', text: 'For AVP Ayush we presented six villa types, pricing and investor benefits in one clear sales brochure.' },
      { name: 'Leads, then site visits', text: 'We track enquiries all the way to site visits, so you know which channel sells.' },
    ],
    faqs: [
      { q: 'When should marketing start for a new project?', a: 'Ideally three to six months before launch, so branding, brochures, renders and pre-launch leads are ready on day one.' },
      { q: 'Do you handle RERA details in ads?', a: 'Yes. We include your RERA registration and required disclosures in brochures, hoardings and digital ads.' },
      { q: 'Can you market to NRI buyers?', a: 'Yes. We run targeted campaigns for Malayali audiences in the Gulf and elsewhere, with WhatsApp-first follow-up across time zones.' },
      { q: 'Do you sell properties directly?', a: 'We generate and qualify buyer enquiries and pass them to you or your sales team. Bookings and paperwork stay with you.' },
    ],
    cta: 'Launching a project or selling a property? Tell us about it and we will send a marketing plan and quote.',
  },
  {
    slug: 'outdoor-advertising',
    name: 'Outdoor Advertising',
    icon: 'signpost',
    short: 'Hoardings, unipoles, transit and on-ground campaigns where your buyers travel.',
    title: 'Outdoor Advertising & Hoardings in Calicut | Bayaan',
    description: 'Hoardings, unipoles, transit and on-ground campaigns planned and managed end to end for maximum local visibility.',
    h1: 'Outdoor Advertising and Hoardings',
    keyword: 'outdoor advertising Calicut',
    accent: 'yellow',
    intro: [
      'Bayaan India plans and manages outdoor advertising in Calicut and across Kerala: hoardings, unipoles, transit media and on-ground activations.',
      'We choose locations by where your buyers actually travel, design for a three-second glance and handle printing, mounting and monitoring.',
    ],
    deliverables: [
      { name: 'Hoardings and unipoles', text: 'High-visibility sites on main roads, junctions and highways.' },
      { name: 'Transit advertising', text: 'Bus, auto-rickshaw and vehicle branding that moves through the city.' },
      { name: 'Mall and venue media', text: 'Displays and standees where shoppers make decisions.' },
      { name: 'On-ground activations', text: 'Kiosks, stalls and promotional events that meet customers face to face.' },
      { name: 'Design for distance', text: 'Artwork built to be read in seconds from a moving vehicle.' },
      { name: 'Print, mounting and monitoring', text: 'Production, installation and photo proof of every site.' },
    ],
    process: standardProcess(
      'We shortlist sites with photos and traffic notes, design the artwork for each format, then manage printing and installation.',
      'Your campaign goes up on schedule, and you receive photo proof of every site plus a mid-campaign check.',
    ),
    audience: [
      { name: 'Retail and showrooms', text: 'need footfall from the roads around their store.' },
      { name: 'Real estate projects', text: 'need visibility on the routes their buyers drive every day.' },
      { name: 'Events and launches', text: 'need a short, intense burst of awareness across the city.' },
    ],
    work: ['snoozy', 'tegfly'],
    workNote: 'Shown here: outdoor-ready brand systems we designed. Live outdoor campaign photos are being collected.', // TODO: replace with real outdoor campaigns
    why: [
      { name: 'Sites chosen with data', text: 'We recommend locations by route, traffic and visibility, with photos of each site before you commit.' },
      { name: 'Designed for the road', text: 'Short headlines, big type and high contrast that work at 60 km/h.' },
      { name: 'Proof of display', text: 'You get dated photos of every installed site, so you know your money is on the street.' },
    ],
    faqs: [
      { q: 'How much does a hoarding cost in Calicut?', a: 'It depends on size, location and duration. We share a site list with rates for each option in your written quote.' },
      { q: 'What is the minimum campaign period?', a: 'Most hoarding sites are booked monthly. Transit and activation campaigns can be shorter, depending on the format.' },
      { q: 'Do you handle permissions?', a: 'We work with site owners and vendors who hold the required permissions, and we handle the coordination for you.' },
      { q: 'Can outdoor work with digital ads?', a: 'Yes. Combining hoardings with location-targeted social ads usually lifts recall and enquiries more than either alone.' },
    ],
    cta: 'Want your brand seen on the right roads? Tell us your area and budget and we will send a site plan and quote.',
  },
  {
    slug: 'web-development',
    name: 'Web Design & Development',
    icon: 'code-xml',
    short: 'Fast, mobile-friendly, SEO-ready websites built to turn visitors into enquiries.',
    title: 'Website Design & Development in Calicut | Bayaan',
    description: 'Fast, mobile-friendly, SEO-ready websites for businesses that want enquiries, built by Bayaan India.',
    h1: 'Website Design and Development',
    keyword: 'website design Calicut',
    accent: 'purple',
    intro: [
      'Bayaan India offers website design in Calicut for businesses that want more than an online brochure. We design and build fast, mobile-first websites that rank on Google and turn visitors into enquiries.',
      'From a five-page company site to a product catalogue, every site is built to be easy for you to update.',
    ],
    deliverables: [
      { name: 'Website design', text: 'Custom layouts that match your brand, designed for phones first.' },
      { name: 'Development', text: 'Fast, secure sites built with modern frameworks or WordPress, depending on your needs.' },
      { name: 'SEO foundations', text: 'Page titles, structure, schema and speed set up for local search.' },
      { name: 'Enquiry tools', text: 'Quote forms, WhatsApp buttons and call tracking connected to your inbox.' },
      { name: 'Content and copy', text: 'Clear, keyword-aware writing and professional imagery.' },
      { name: 'Hosting and care', text: 'Domain, hosting, backups and updates handled after launch.' },
    ],
    process: standardProcess(
      'We plan the sitemap and content, design key pages for your approval, then build, test on real phones and connect tracking.',
      'Your site launches on your domain with analytics, Search Console and a short training session for your team.',
    ),
    audience: [
      { name: 'Service businesses', text: 'need a site that explains what they do and collects enquiries.' },
      { name: 'Manufacturers and brands', text: 'need a product catalogue that dealers and buyers can browse.' },
      { name: 'Projects and launches', text: 'need landing pages that capture leads during a campaign.' },
    ],
    work: [],
    workNote: 'Web development case studies are being prepared.', // TODO: add once web works arrive
    why: [
      { name: 'Speed is built in', text: 'We aim for pages that load in under 2.5 seconds on mobile and test every page before launch.' },
      { name: 'Built for enquiries', text: 'Every page has a clear next step: a quote form, a call button or WhatsApp.' },
      { name: 'Marketing included', text: 'Our digital team can run ads and SEO on the same site, so it keeps working after launch.' },
    ],
    faqs: [
      { q: 'How long does a website take?', a: 'A typical company website takes three to five weeks, depending on the number of pages and how quickly content is ready.' },
      { q: 'Will I be able to edit the website?', a: 'Yes. We set up an editing dashboard for the pages you update often, and train your team to use it.' },
      { q: 'Do you provide hosting and a domain?', a: 'We can register your domain and set up reliable hosting, or work with what you already have.' },
      { q: 'Will my website show up on Google?', a: 'We build every site with SEO foundations and submit it to Google. Ranking for competitive terms takes ongoing SEO work over months.' },
    ],
    cta: 'Need a website that brings in enquiries? Tell us what you have in mind and we will send a plan and quote.',
  },
];

export const serviceBySlug = (slug: string) => services.find((s) => s.slug === slug);
