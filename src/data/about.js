// src/data/about.js
/**
 * Structured About Page Content for Joey Matterhorn's Marketing Academy
 */
import { SKOOL_URL } from "../config/site.js";
import { withBase } from "../lib/url.js";

export const ABOUT_SEO = Object.freeze({
  title: "About Joey Matterhorn | Founder Story & Marketing Academy",
  description:
    "Discover how Joe Delfgauw built Joey Matterhorn's Marketing Academy—pairing $9/mo Academy courses, internal SaaS tools (LeadBranch, LanderPage, LanderForms, Validiform), and Tier 3 enterprise SMS & technical support.",
});

export const ABOUT_HERO = Object.freeze({
  kicker: "ABOUT JOEY MATTERHORN",
  headline: "Built by Operators Who Run the Campaigns, Not Classroom Theorists",
  lead: "Founded by entrepreneur and digital marketer Joe Delfgauw, Joey Matterhorn's Marketing Academy combines real-world marketing education, internal lead-management software, and hands-on technical teams into one clear growth path.",
  primaryCta: Object.freeze({
    label: "Join the Academy",
    href: SKOOL_URL,
    external: true,
  }),
  secondaryCta: Object.freeze({
    label: "Compare Membership Tiers",
    href: withBase("/#memberships"),
    external: false,
  }),
  image: Object.freeze({
    src: withBase("/images/homepage/joe-bridge-portrait.webp"),
    width: 2560,
    height: 1707,
    alt: "Joe Delfgauw standing in a navy blazer on a blue steel pedestrian bridge in downtown Grand Rapids",
  }),
});

export const ORIGIN_STORY = Object.freeze({
  kicker: "THE ORIGIN STORY",
  heading: "From a Live Brand Experiment to a Full Growth Ecosystem",
  paragraphs: Object.freeze([
    "Joe Delfgauw has been launching and scaling online businesses since the late 1990s—across affiliate marketing, search engine optimization, high-volume lead generation, and paid media buying.",
    "Joey Matterhorn began as a practical challenge: take a memorable persona and prove how real search strategy, positioning, and content execution can build brand authority from scratch.",
    "Instead of locking newcomers into expensive retainers or disconnected courses, the Marketing Academy was structured to meet every member where they are today—whether you are just learning the ropes at $9/month, managing active campaigns with our SaaS tools at $99/month, or scaling enterprise messaging with our engineers at $999/month.",
  ]),
  icon: Object.freeze({
    src: withBase("/images/brand/peak-icon.webp"),
    width: 459,
    height: 327,
  }),
  image: Object.freeze({
    src: withBase("/images/homepage/joe-mural-pointing.webp"),
    width: 2560,
    height: 1707,
    alt: "Joe Delfgauw pointing confidently toward the camera in front of a vibrant downtown mural",
  }),
});

export const SAAS_ECOSYSTEM_STORY = Object.freeze({
  kicker: "INTERNAL SOFTWARE BUILT FOR OPERATORS",
  heading: "Why Tier 2 ($99/mo) Includes Our Own SaaS Stack",
  lead: "Once marketers move from learning into live campaigns, software fragmentation slows them down. Tier 2 unlocks the exact internal software package Joe’s teams built to capture, validate, organize, and convert leads.",
  tools: Object.freeze([
    {
      code: "LB",
      name: "LeadBranch",
      role: "Lead Management & Segmentation",
      detail:
        "Organize incoming prospects, manage active pipelines, and segment leads based on submitted data and interests.",
      url: "https://leadbranch.io/",
      linkLabel: "Visit LeadBranch",
    },
    {
      code: "LP",
      name: "LanderPage",
      role: "Landing Page Conversion Tools",
      detail:
        "Build and launch dedicated landing pages engineered to convert paid and organic prospects cleanly.",
      url: "https://landerpage.io/",
      linkLabel: "Visit LanderPage",
    },
    {
      code: "LF",
      name: "LanderForms",
      role: "Form-Based Lead Capture",
      detail:
        "Capture structured prospect details cleanly from your websites, landing pages, and multi-channel campaigns.",
      url: "",
      linkLabel: "Included in Tier 2 & Tier 3",
    },
    {
      code: "VF",
      name: "Validiform",
      role: "Form Validation & TCPA Compliance",
      detail:
        "Improve lead quality and document consent verification at capture to protect high-volume marketing operations.",
      url: "https://validiform.com/",
      linkLabel: "About Validiform",
    },
  ]),
});

export const TEAM_BENCH_DATA = Object.freeze({
  kicker: "TIER 3 TECHNICAL BENCH ($999/MO)",
  heading: "Direct Access to Joe, Developers & Deployment Specialists",
  lead: "Large-scale messaging requires more than theory or templates. Tier 3 connects established businesses and agencies with the people who handle carrier compliance, system architecture, and live deployments.",
  cards: Object.freeze([
    {
      title: "Joe Delfgauw · High-Volume SMS Strategy",
      detail:
        "Work directly with Joe on high-volume SMS campaign architecture, compliance readiness, and scalable multi-channel lead follow-up.",
    },
    {
      title: "Carrier Approvals · Short Code, 10DLC & Toll-Free",
      detail:
        "Navigate SMS Short Code applications, 10DLC brand and campaign registration, and Toll-Free SMS approvals with experienced guidance.",
    },
    {
      title: "Development & Deployment Teams",
      detail:
        "Tap into our Development Team and Deployment Team for technical assistance across SMS marketing infrastructure, email systems, and call center requirements.",
    },
  ]),
});

export const ABOUT_GALLERY = Object.freeze([
  {
    src: withBase("/images/homepage/joe-rooftop-profile.webp"),
    width: 2560,
    height: 1707,
    alt: "Profile view of Joe Delfgauw overlooking the city skyline from an open rooftop deck",
    caption: "Operator-first digital strategy",
  },
  {
    src: withBase("/images/homepage/jm-business-growth.jpg"),
    width: 1200,
    height: 898,
    alt: "Joe Delfgauw smiling outside a glass-walled downtown arena",
    caption: "Live Academy workshops & trainings",
  },
  {
    src: withBase("/images/homepage/joe-rooftop-smile.webp"),
    width: 2560,
    height: 1707,
    alt: "Joe Delfgauw smiling on a sunlit city rooftop overlooking downtown buildings",
    caption: "Built in Grand Rapids, serving marketers everywhere",
  },
]);

export const ABOUT_CLOSING_CTA = Object.freeze({
  kicker: "NEXT STEP",
  heading: "Start Where You Are Today",
  lead: "Join the Marketing Academy at $9, $99, or $999 per month—or contact our team to discuss Tier 3 Enterprise SMS, email, and call center implementation.",
  primaryCta: Object.freeze({
    label: "Join the Academy",
    href: SKOOL_URL,
    external: true,
  }),
  secondaryCta: Object.freeze({
    label: "Contact Our Team",
    href: withBase("/contact/"),
    external: false,
  }),
});
