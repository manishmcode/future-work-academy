import { COMPANY } from '../config/company';

const SITE = COMPANY.siteUrl;

const IDS = {
  organization: `${SITE}/#organization`,
  logo: `${SITE}/#logo`,
  website: `${SITE}/#website`,
  learningService: `${SITE}/#learning-service`,
} as const;

const organization = () => ({
  '@type': 'Organization',
  '@id': IDS.organization,
  name: COMPANY.brandName,
  legalName: COMPANY.name,
  url: `${SITE}/`,
  logo: {
    '@type': 'ImageObject',
    '@id': IDS.logo,
    url: COMPANY.logoUrl,
    contentUrl: COMPANY.logoUrl,
  },
  email: COMPANY.supportEmail,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Suite F, Ground Floor, Breakspear Park, Breakspear Way',
    postalCode: 'HP2 4TZ',
    addressLocality: 'Hemel Hempstead',
    addressRegion: 'Hertfordshire',
    addressCountry: 'United Kingdom',
  },
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: COMPANY.supportEmail,
  },
});

const website = () => ({
  '@type': 'WebSite',
  '@id': IDS.website,
  url: `${SITE}/`,
  name: COMPANY.brandName,
  inLanguage: ['en', 'de'],
  publisher: organization(),
});

const learningService = () => ({
  '@type': 'Service',
  '@id': IDS.learningService,
  name: `${COMPANY.brandName} Online Learning`,
  serviceType: 'Online education and productivity training',
  description:
    'An online learning service offering courses in English & German covering AI productivity, time management, personal productivity, remote work, freelancing, and online business, along with scheduled live classes.',
  provider: { '@id': IDS.organization },
  url: `${SITE}/`,
});

const pricingOffer = (
  offerId: string,
  serviceId: string,
  offerName: string,
  serviceName: string,
  price: string,
  description: string,
  image: string,
  serviceType = 'Monthly online course membership',
) => ({
  '@type': 'Offer',
  '@id': offerId,
  name: offerName,
  url: `${SITE}/pricing/`,
  price,
  priceCurrency: 'EUR',
  seller: { '@id': IDS.organization },
  itemOffered: {
    '@type': 'Service',
    '@id': serviceId,
    name: serviceName,
    image,
    serviceType,
    description,
    provider: { '@id': IDS.organization },
  },
  priceSpecification: {
    '@type': 'UnitPriceSpecification',
    price,
    priceCurrency: 'EUR',
    unitText: 'month',
    billingDuration: 'P1M',
  },
});

const pricingMainEntity = () => ({
  '@type': 'OfferCatalog',
  '@id': `${SITE}/pricing/#membership-plans`,
  name: 'FutureWorkAcademy Course Membership Plans',
  itemListElement: [
    pricingOffer(
      `${SITE}/pricing/#basic-plan-offer`,
      `${SITE}/pricing/#basic-plan`,
      'Basic Monthly Membership',
      'FutureWorkAcademy Basic Plan',
      '18.00',
      'Cancel anytime. Access selected video learning resources for practical personal and professional development.',
      COMPANY.pricingPlanImages.basic,
    ),
    pricingOffer(
      `${SITE}/pricing/#classic-plan-offer`,
      `${SITE}/pricing/#classic-plan`,
      'Classic Monthly Membership',
      'FutureWorkAcademy Classic Plan',
      '48.00',
      'Cancel anytime. Access video courses for productivity, remote work, freelancing, and online business skills.',
      COMPANY.pricingPlanImages.classic,
    ),
    pricingOffer(
      `${SITE}/pricing/#premium-plan-offer`,
      `${SITE}/pricing/#premium-plan`,
      'Premium Monthly Membership',
      'FutureWorkAcademy Premium Plan',
      '98.00',
      'Cancel anytime. Access video courses, practical learning resources, scheduled instructor-led live classes, direct interaction with instructors, demonstrations, questions during live sessions, and member class access through your account.',
      COMPANY.pricingPlanImages.premium,
      'Monthly online course membership with live instructor-led classes',
    ),
  ],
});

const pageBreadcrumb = (path: string, name: string) => ({
  '@type': 'BreadcrumbList',
  '@id': `${SITE}${path}/#breadcrumb`,
  itemListElement: [
    {
      '@type': 'ListItem',
      position: 1,
      name: 'Home',
      item: `${SITE}/`,
    },
    {
      '@type': 'ListItem',
      position: 2,
      name,
      item: `${SITE}${path}/`,
    },
  ],
});

type PageSchemaInput = {
  path: string;
  title: string;
  description: string;
  breadcrumbName?: string;
};

/**
 * Single root WebPage JSON-LD object. WebSite, Organization and Service are nested under WebPage
 * so validators show one detected item, not multiple top-level entities.
 */
export const buildStructuredData = ({ path, title, description, breadcrumbName }: PageSchemaInput) => {
  const pageUrl = path === '/' ? `${SITE}/` : `${SITE}${path}/`;

  const page: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: title,
    description,
    inLanguage: 'en',
    isPartOf: website(),
    publisher: { '@id': IDS.organization },
  };

  if (path !== '/' && breadcrumbName) {
    page.breadcrumb = pageBreadcrumb(path, breadcrumbName);
  }

  switch (path) {
    case '/':
    case '/unsubscribe':
    case '/signup':
      page.about = learningService();
      break;
    case '/pricing':
      page.about = learningService();
      page.mainEntity = pricingMainEntity();
      break;
    case '/terms-conditions':
    case '/privacy-policy':
    case '/imprint':
      page.about = { '@id': IDS.organization };
      break;
    default:
      break;
  }

  return page;
};
