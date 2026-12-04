// src/config/site.js
/**
 * Central Brand & Navigation Configuration for Joey Matterhorn's Marketing Academy
 * Update contact placeholders once final business contact details are confirmed.
 */

import { withBase } from '../lib/url.js';

export const SITE_NAME = 'Joey Matterhorn';
export const SITE_TAGLINE = 'Marketing Academy · Learn, Implement & Scale';
export const SITE_URL = (import.meta.env.PUBLIC_SITE_URL || 'https://joeymatterhorn.com').replace(/\/$/, '');
export const SKOOL_URL = 'https://www.skool.com/joe-delfgauw/about';

export const DEFAULT_PAGE_TITLE = `${SITE_NAME}'s Marketing Academy | Learn, Implement & Scale`;
export const DEFAULT_META_DESCRIPTION =
  "Join Joey Matterhorn's Marketing Academy: $9/mo Academy courses, $99/mo internal SaaS lead-management suite, and $999/mo enterprise SMS, email, and call center implementation.";

// TODO: Confirm official Joey Matterhorn public email, phone, and mailing address before launch.
export const CONTACT_INFO = Object.freeze({
  phoneDisplay: '(888) 393-2388',
  phoneHref: 'tel:+18883932388',
  email: 'Support@joeymatterhorn.com',
  streetAddress: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'US',
});

export const NAV_LINKS = Object.freeze([
  { label: 'Home', href: withBase('/') },
  { label: 'Memberships', href: withBase('/#memberships') },
  { label: 'SaaS Tools', href: withBase('/#tools') },
  { label: 'About', href: withBase('/about/') },
  { label: 'Contact', href: withBase('/contact/') },
]);
