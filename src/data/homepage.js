// src/data/homepage.js
/**
 * Structured Homepage Data for Joey Matterhorn's Marketing Academy
 *
 * Shaped for future WPGraphQL / ACF (`templatePageFields` + modular sections) hydration
 * while rendering complete Marketing Academy membership, SaaS, and support details today.
 */
import { SKOOL_URL, CONTACT_INFO } from "../config/site.js";
import { withBase } from "../lib/url.js";

export const HOMEPAGE_SEO = Object.freeze({
  title: "Joey Matterhorn's Marketing Academy | Learn, Implement & Scale",
  description:
    "Start with $9/month Academy courses, add LeadBranch, LanderPage, LanderForms, and Validiform at $99/month, or scale SMS, email, and call center systems with direct technical support at $999/month.",
});

export const HERO_DATA = Object.freeze({
  headline: "Learn Marketing. Implement the Tools. Scale at Volume.",
  subheadline:
    "Meet your business where it is today: start with $9/month Academy courses, unlock Joe’s internal SaaS lead-management toolkit at $99/month, or scale SMS, email, and call center systems with direct technical support at $999/month.",
  primaryCta: Object.freeze({
    label: "View Membership Tiers",
    href: "#memberships",
    external: false,
  }),
  secondaryCta: Object.freeze({
    label: "Join the Academy",
    href: SKOOL_URL,
    external: true,
  }),
  backgroundImage: Object.freeze({
    src: withBase("/joey-matterhorn-hero-background.webp"),
    width: 2560,
    height: 1600,
  }),
  portraitImage: Object.freeze({
    src: withBase("/joey-matterhorn-profile.png"),
    width: 1752,
    height: 2336,
    alt: "Joe Delfgauw, founder of Joey Matterhorn, smiling in a dark blazer and patterned button-down shirt",
  }),
});

export const PROGRESSION_DATA = Object.freeze({
  kicker: "THE MARKETING ACADEMY PROGRESSION",
  heading: "Meet Your Business Where It Is — Grow Into the Next Level",
  lead: "LEARN → IMPLEMENT → SCALE. Start with practical marketing knowledge, add internal software when you are ready to capture leads, and bring in Joe’s technical teams when volume demands enterprise infrastructure.",
  steps: Object.freeze([
    {
      step: "01 · LEARN",
      title: "Get the Knowledge & Community",
      summary:
        "Join the Marketing Academy for live training sessions, pre-recorded video lessons, step-by-step modules, and ongoing marketing insights.",
      href: withBase("/#tier-1"),
    },
    {
      step: "02 · IMPLEMENT",
      title: "Put It Into Action With SaaS Tools",
      summary:
        "Keep full Tier 1 education and unlock LeadBranch, LanderPage, LanderForms, and Validiform to capture, validate, segment, and manage leads.",
      href: withBase("/#tier-2"),
    },
    {
      step: "03 · SCALE",
      title: "Scale With Direct Technical Teams",
      summary:
        "Access Joe plus our Development and Deployment teams for high-volume SMS strategy, Short Code / 10DLC / Toll-Free approvals, email, and call center systems.",
      href: withBase("/#tier-3"),
    },
  ]),
});

export const MEMBERSHIP_DATA = Object.freeze({
  kicker: "MEMBERSHIP LEVELS & WHAT IS INCLUDED",
  heading: "Choose Your Marketing Academy Membership",
  lead: "Every level builds directly on the one before it—giving you a clear, affordable path from learning the fundamentals to operating high-volume communication systems.",
  tiers: Object.freeze([
    {
      id: "tier-1",
      name: "Marketing Academy Membership",
      price: "$9",
      period: "/month",
      tagline: "Learn, Explore & Get Started",
      badge: "Start Learning",
      featured: false,
      description:
        "Designed for individuals who are new to marketing, entrepreneurship, lead generation, or Joe's educational content.",
      includesHeading: "Members receive:",
      features: Object.freeze([
        "Access to the Marketing Academy community",
        "Access to live training sessions",
        "Access to a library of pre-recorded training videos",
        "Educational videos, lessons, and step-by-step learning modules",
        "Ongoing access to Joe's marketing insights, strategies, and information",
      ]),
      whoIsItFor:
        "People who are just getting started and want to get their feet wet with marketing education—ideal for exploring new strategies and building knowledge before investing in business tools.",
      valueSummary:
        "An affordable way to learn, gain knowledge, and become part of the Marketing Academy community for just $9 per month.",
      cta: Object.freeze({
        label: "Join Tier 1 in the Academy",
        href: SKOOL_URL,
        external: true,
      }),
    },
    {
      id: "tier-2",
      name: "Marketing Academy + SaaS Business Tools",
      price: "$99",
      period: "/month",
      tagline: "Learn, Implement & Manage Leads",
      badge: "Most Popular for Business Owners",
      featured: true,
      description:
        "Designed for business owners, marketers, and entrepreneurs who are ready to put what they learn into action.",
      includesHeading: "Everything in Tier 1, PLUS Joe's SaaS package:",
      features: Object.freeze([
        "LeadBranch — Lead management, organization, and prospect segmentation",
        "LanderPage — Landing page tools to capture and convert prospects",
        "LanderForms — Form-based lead capture and information collection",
        "Validiform — Form validation and lead-quality compliance support",
        "Full access to Tier 1 Academy community, live trainings & video library",
      ]),
      whoIsItFor:
        "Businesses that already have a website, generate leads, and need a unified system to collect, organize, segment, and follow up with prospects.",
      valueSummary:
        "Members get the education AND the practical software tools to implement what they learn, capture more opportunities, and manage every lead.",
      cta: Object.freeze({
        label: "Join Tier 2 in the Academy",
        href: SKOOL_URL,
        external: true,
      }),
    },
    {
      id: "tier-3",
      name: "Marketing Academy Enterprise & Implementation",
      price: "$999",
      period: "/month",
      tagline: "Scale, Automate & Get Direct Technical Support",
      badge: "High-Volume Scale",
      featured: false,
      description:
        "Designed for established businesses, agencies, and high-volume marketers needing advanced messaging infrastructure and hands-on technical support.",
      includesHeading: "Everything in Tiers 1 & 2, PLUS:",
      features: Object.freeze([
        "Direct access to Joe for high-volume SMS strategy and support",
        "Assistance with SMS Short Code, 10DLC, and Toll-Free applications & approvals",
        "Access to our Development Team and Deployment Team",
        "Technical assistance with SMS marketing and email communication systems",
        "Assistance with call center requirements and implementation needs",
      ]),
      whoIsItFor:
        "Organizations operating at larger scale that have moved beyond basic lead capture and need help building, approving, deploying, and managing large-scale SMS, email, and call center operations.",
      valueSummary:
        "Gain direct access to Joe, experienced developers, and deployment specialists to navigate carrier requirements and operate at scale.",
      cta: Object.freeze({
        label: "Enroll in Tier 3 in the Academy",
        href: SKOOL_URL,
        external: true,
      }),
      secondaryCta: Object.freeze({
        label: "Ask About Enterprise Setup",
        href: withBase("/contact/"),
        external: false,
      }),
    },
  ]),
  tableTitle: "The Three-Level Membership at a Glance",
  comparisonRows: Object.freeze([
    {
      membership: "Tier 1 – Education",
      price: "$9 / mo",
      benefit: "Learn and grow",
      includes:
        "Academy community, live trainings, video library, step-by-step modules",
      bestFor: "Beginners & explorers building core marketing knowledge",
    },
    {
      membership: "Tier 2 – Education + SaaS",
      price: "$99 / mo",
      benefit: "Learn, implement, and manage leads",
      includes: "All Tier 1 + LeadBranch, LanderPage, LanderForms & Validiform",
      bestFor:
        "Active business owners & marketers capturing and managing leads",
    },
    {
      membership: "Tier 3 – Enterprise + Support",
      price: "$999 / mo",
      benefit: "Scale communications with technical assistance",
      includes:
        "All Tiers 1 & 2 + Joe, Dev & Deployment Teams, Short Code / 10DLC / Call Center",
      bestFor:
        "Agencies & high-volume operators scaling SMS, email & call centers",
    },
  ]),
});

export const SAAS_TOOLS_DATA = Object.freeze({
  kicker: "INCLUDED IN TIER 2 ($99/MO) & TIER 3 ($999/MO)",
  heading: "Internal SaaS Business Tools Built for Real Lead Flow",
  lead: "Stop duct-taping disconnected tools together. Tier 2 pairs your Academy training with Joe's internal software suite so you can capture, validate, organize, and convert prospects from day one.",
  tools: Object.freeze([
    {
      code: "LB",
      category: "Lead Management & CRM",
      name: "LeadBranch",
      summary:
        "Centralize incoming prospects, organize campaign pipelines, and segment leads based on their responses and interests for sharper follow-up.",
      url: "https://leadbranch.io/",
      linkLabel: "Explore LeadBranch",
    },
    {
      code: "LP",
      category: "Landing Page Builder",
      name: "LanderPage",
      summary:
        "Launch conversion-focused landing pages quickly to capture high-intent traffic from paid media, organic search, and SMS campaigns.",
      url: "https://landerpage.io/",
      linkLabel: "Explore LanderPage",
    },
    {
      code: "LF",
      category: "Form Lead Capture",
      name: "LanderForms",
      summary:
        "Deploy structured multi-step and embedded lead-capture forms built to collect clean prospect information across your websites and funnels.",
      url: "",
      linkLabel: "Included in Tier 2 & Tier 3",
    },
    {
      code: "VF",
      category: "Validation & TCPA Compliance",
      name: "Validiform",
      summary:
        "Strengthen lead quality and form verification with session-backed proof of consent and TCPA compliance protection at the point of capture.",
      url: "https://validiform.com/",
      linkLabel: "About Validiform",
    },
  ]),
  workflowsKicker: "ONE COHESIVE WORKFLOW",
  workflowsHeading: "Built for businesses that need one cohesive system to:",
  workflowsImage: Object.freeze({
    src: withBase("/images/homepage/hand-holding-device-with-marketing-icons.jpg"),
    width: 1200,
    height: 896,
    alt: "Hand holding a smartphone beneath glowing purple digital marketing, AI, analytics, and audience targeting icons",
  }),
  workflows: Object.freeze([
    "Collect leads cleanly from websites and active marketing campaigns",
    "Organize and manage incoming prospects in one central workspace",
    "Segment leads automatically based on submitted information and interests",
    "Build and publish high-converting landing pages and lead-capture forms",
    "Create a consistent, accountable lead-generation and follow-up process",
  ]),
  cta: Object.freeze({
    label: "Unlock the SaaS Suite in Tier 2 ($99/mo)",
    href: SKOOL_URL,
    external: true,
  }),
});

export const ENTERPRISE_DATA = Object.freeze({
  kicker: "TIER 3 · ENTERPRISE & IMPLEMENTATION ($999/MO)",
  heading: "High-Volume Infrastructure With Joe & Our Technical Teams",
  lead: "When your business moves beyond basic lead capture, Tier 3 puts Joe Delfgauw, our Development Team, and our Deployment Team in your corner to help build, approve, and run communications at scale.",
  backgroundImage: Object.freeze({
    src: withBase("/images/homepage/mountain-backdrop.webp"),
    width: 2560,
    height: 1280,
  }),
  featureImage: Object.freeze({
    src: withBase("/images/homepage/improved-call-center-strategy.jpg"),
    width: 977,
    height: 1200,
    alt: "Call center specialist wearing a headset and smiling while working at a desk with a colleague in the background",
  }),
  pillars: Object.freeze([
    {
      title: "SMS Strategy, Short Code, 10DLC & Toll-Free Approvals",
      detail:
        "Work directly with Joe on high-volume SMS strategy while getting hands-on help with Short Code applications, 10DLC registration, and Toll-Free SMS number approvals.",
    },
    {
      title: "Direct Access to Development & Deployment Teams",
      detail:
        "Tap into experienced developers and deployment specialists for technical assistance with SMS marketing infrastructure and production rollouts.",
    },
    {
      title: "Email Systems & Call Center Implementation",
      detail:
        "Get practical technical support aligning your email communication systems and call center requirements so high-volume campaigns convert smoothly.",
    },
  ]),
  cta: Object.freeze({
    label: "Join Tier 3 in the Academy",
    href: SKOOL_URL,
    external: true,
  }),
  secondaryCta: Object.freeze({
    label: "Contact Our Technical Team",
    href: withBase("/contact/"),
    external: false,
  }),
});

export const STORY_DATA = Object.freeze({
  kicker: "MEET JOE DELFGAUW",
  heading: "Why Joey Matterhorn Built the Marketing Academy",
  lead: "Started as a real-world search and brand-building experiment, Joey Matterhorn grew into a training hub and software ecosystem built by practitioners who run active campaigns every day.",
  paragraphs: Object.freeze([
    "After building online businesses since the late 1990s, Joe Delfgauw launched Joey Matterhorn to prove how smart positioning, technical search execution, and disciplined media buying create measurable demand without inflated guru hype.",
    "The Marketing Academy packages those playbooks—and the exact internal software and engineering support teams behind them—into three clear tiers so beginners, active business owners, and high-volume operators each get what they need.",
  ]),
  highlights: Object.freeze([
    "Start learning immediately for $9/month inside the Academy community.",
    "Graduate to LeadBranch, LanderPage, LanderForms & Validiform at $99/month when ready to implement.",
    "Bring in Joe, developers, and deployment specialists at $999/month to scale SMS, email & call centers.",
  ]),
  cta: Object.freeze({
    label: "Read the Full About Story",
    href: withBase("/about/"),
  }),
  icon: Object.freeze({
    src: withBase("/images/brand/peak-icon.webp"),
    width: 459,
    height: 327,
  }),
  image: Object.freeze({
    src: withBase("/images/homepage/onlie-class-with-joey-matterhorn-academy.jpg"),
    width: 977,
    height: 1200,
    alt: "Student wearing headphones and taking notes while attending a live Joey Matterhorn Marketing Academy online video class",
  }),
});

export const PARTNER_LOGOS = Object.freeze([
  {
    name: "Home Owner Pro Experts",
    src: withBase("/images/partners/hope-logo.png"),
    width: 1920,
    height: 468,
    alt: "Home Owner Pro Experts partner brand logo",
  },
  {
    name: "Text-Calibur",
    src: withBase("/images/partners/text-calibur-logo.png"),
    width: 844,
    height: 247,
    alt: "Text-Calibur SMS marketing brand logo",
  },
  {
    name: "BizWhisperer",
    src: withBase("/images/partners/bizwhisperer-logo.png"),
    width: 955,
    height: 130,
    alt: "BizWhisperer business advisory brand logo",
  },
  {
    name: "Online Lead Exchange",
    src: withBase("/images/partners/online-lead-exchange.png"),
    width: 1043,
    height: 314,
    alt: "Online Lead Exchange brand logo",
  },
  {
    name: "LanderPage",
    src: withBase("/images/partners/landerpage-logo.png"),
    width: 2880,
    height: 539,
    alt: "LanderPage landing page software logo",
  },
  {
    name: "Microspire",
    src: withBase("/images/partners/microspire-logo.png"),
    width: 807,
    height: 184,
    alt: "Microspire brand logo",
  },
]);

export const GALLERY_DATA = Object.freeze({
  kicker: "INSIDE THE ACADEMY",
  heading: "Live Trainings, Video Modules & Operator Sessions",
  lead: "Get behind-the-scenes access to Joe’s strategy sessions, live trainings, and step-by-step workshops inside the Academy community.",
  photos: Object.freeze([
    {
      src: withBase("/images/homepage/jm-business-growth.jpg"),
      width: 1200,
      height: 896,
      alt: "Hand drawing glowing purple upward growth arrows symbolizing business and marketing momentum",
      caption: "Proven strategies built for measurable business growth",
      featured: true,
    },
    {
      src: withBase("/images/homepage/coporate-crowd-learning-academy.jpg"),
      width: 1200,
      height: 896,
      alt: "Group of business professionals seated in a bright seminar room taking notes during a Marketing Academy training session",
      caption: "Live Academy workshops & team training sessions",
      featured: false,
    },
    {
      src: withBase("/images/homepage/enterprise-crowd-learning-matterhorn-academy.jpg"),
      width: 1200,
      height: 896,
      alt: "Business professionals seated together taking notes and smiling during an enterprise Marketing Academy session",
      caption: "Enterprise team training & implementation",
      featured: false,
    },
    {
      src: withBase("/images/homepage/learning-academy-digital.jpg"),
      width: 1200,
      height: 896,
      alt: "Open hand holding a glowing purple graduation cap and lightbulb surrounded by digital course, video, and analytics icons",
      caption: "Step-by-step Academy courses and learning modules",
      featured: false,
    },
  ]),
  seminarSpotlight: Object.freeze({
    kicker: "LIVE TRAINING & COMMUNITY",
    title: "Inside the Marketing Academy Community",
    summary:
      "Every membership tier starts with full access to our Academy community—combining live training sessions, an organized library of pre-recorded lessons, and ongoing strategies directly from Joe.",
    details: Object.freeze([
      "Community Platform: Hosted inside our online Academy (Tier 1, 2 & 3)",
      "Curriculum: Live trainings, video library & step-by-step modules",
      "Entry Point: Start learning today for $9/month",
    ]),
    image: Object.freeze({
      src: withBase("/images/homepage/eventbrite-poster.webp"),
      width: 2000,
      height: 2000,
      alt: "Joey Matterhorn Presents The Art of Making Money Online live training poster featuring Joe Delfgauw",
    }),
    cta: Object.freeze({
      label: "Join the Academy Community",
      href: SKOOL_URL,
      external: true,
    }),
  }),
});

export const ACADEMY_CTA_DATA = Object.freeze({
  kicker: "GET STARTED TODAY",
  heading: "Ready to Learn, Implement, or Scale With Joey Matterhorn?",
  lead: "Join the Marketing Academy starting at $9/month, or leave your email below for updates—and reach out directly if your team is evaluating Tier 3 Enterprise SMS and call center support.",
  backgroundImage: Object.freeze({
    src: withBase("/images/homepage/diamond-texture.webp"),
    width: 1600,
    height: 1600,
  }),
  primaryCta: Object.freeze({
    label: "Join the Academy ($9 · $99 · $999)",
    href: SKOOL_URL,
    external: true,
  }),
  secondaryCta: Object.freeze({
    label: "Talk to Our Team",
    href: withBase("/contact/"),
    external: false,
  }),
  privacyNote: "Zero spam. Unsubscribe anytime.",
  contactPreview: Object.freeze({
    email: CONTACT_INFO.email,
    phoneDisplay: CONTACT_INFO.phoneDisplay,
    phoneHref: CONTACT_INFO.phoneHref,
  }),
});
