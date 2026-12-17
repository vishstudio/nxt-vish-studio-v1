export function gql(strings, ...args) {
  let str = "";
  strings.forEach((string, i) => {
    str += string + (args[i] || "");
  });
  return str;
}
export const PagePartsFragmentDoc = gql`
    fragment PageParts on Page {
  __typename
  ... on PageHome {
    seo {
      __typename
      title
      description
    }
    promoBanner {
      __typename
      enabled
      eyebrow
      headline
      endsAt
      code
      ctaLabel
      salesPhone
      message
    }
    heroLabel
    heroTypingPrefix
    heroTypingPhrases
    heroDescription
    heroGallery {
      __typename
      image
      alt
      href
    }
    heroPrimaryCtaLabel
    heroSecondaryCtaLabel
    heroStats {
      __typename
      label
      value
      prefix
      suffix
      format
    }
    serviceSlides {
      __typename
      title
      image
      imageAlt
      href
    }
    popularTemplates {
      __typename
      label
      heading
      description
      buttonLabel
    }
    projectsLabel
    projectsHeading
    projectsDescription
    projectsButtonText
    projectsSiteLinkLabel
    processLabel
    processHeading
    processSubtext
    processSteps {
      __typename
      num
      title
      description
      tags
    }
  }
  ... on PageAbout {
    seo {
      __typename
      title
      description
    }
    heroLabel
    heroTitleLine1
    heroTitleLine2
    heroDescription
    heroCtaLabel
    studioImage
    studioImageAlt
    storyLabel
    introHeading
    introParagraph1
    introParagraph2
    storyCtaLabel
    valuesLabel
    valuesHeading
    values {
      __typename
      id
      title
      description
    }
  }
  ... on PageServices {
    seo {
      __typename
      title
      description
    }
    heroLabel
    heroTitleLine1
    heroTitleLine2
    categories {
      __typename
      category
      description
      image
      imageAlt
      plan
      items
      ctaLabel
    }
    explorer {
      __typename
      label
      heading
      description
      planLabel
      scopeLabel
      ctaLabel
    }
  }
  ... on PageServicePage {
    seo {
      __typename
      title
      description
    }
    label
    title
    description
    primaryCtaLabel
    offersLabel
    offersHeading
    offers {
      __typename
      title
      text
    }
    stepsLabel
    stepsHeading
    steps {
      __typename
      title
      text
    }
    workLabel
    workHeading
    workDescription
    workLayout
    caseStudies {
      __typename
      project {
        ... on Project {
          __typename
          title
          slug
          category
          techStack
          image
          year
          role
          order
          featuredOnHome
          description
          fullDescription
          overview
          overviewImage
          challenge
          challengeImage
          strategy
          strategyImage
          solution
          solutionImage
          gallery
          siteUrl
        }
        ... on Document {
          _sys {
            filename
            basename
            hasReferences
            breadcrumbs
            path
            relativePath
            extension
          }
          id
        }
      }
    }
  }
  ... on PageWebsiteTemplates {
    seo {
      __typename
      title
      description
    }
    label
    title
    description
    chooseLabel
    messageTemplate
    templates {
      __typename
      name
      category
      description
      images
      imageAlt
      popular
    }
  }
  ... on PageSaasProducts {
    seo {
      __typename
      title
      description
    }
    heroLabel
    heroTitleLine1
    heroTitleLine2
    heroDescription
    primaryCtaLabel
    secondaryCtaLabel
    tracksLabel
    tracksHeading
    productTypes {
      __typename
      title
      description
    }
    capabilitiesLabel
    capabilitiesHeading
    capabilitiesDescription
    capabilities {
      __typename
      title
      text
      icon
    }
    deliveryLabel
    deliveryHeading
    phases
  }
  ... on PageBusinessApps {
    seo {
      __typename
      title
      description
    }
    heroLabel
    heroTitleLine1
    heroTitleLine2
    heroDescription
    heroCtaLabel
    appsHeading
    apps {
      __typename
      name
      audience
      description
      image
      features
      url
    }
    appCtaLabel
    appLinkLabel
    emptyHeading
    emptyMessage
    emptyCtaLabel
  }
  ... on PagePricing {
    defaultCarePlan {
      __typename
      title
      price
      priceGbp
      cadence
      summary
    }
    defaultAddOn {
      __typename
      label
      price
      priceGbp
      note
    }
    seo {
      __typename
      title
      description
    }
    heroLabel
    heroTitleLine1
    heroTitleLine2
    heroSubtext
    heroBackgroundImage
    heroBackgroundImageUrl
    pricingCategories {
      __typename
      label
      slug
      plans {
        __typename
        label
        name
        price
        priceGbp
        discountedPrice
        discountedPriceGbp
        priceNote
        delivery
        tagline
        featured
        features
        carePlan {
          __typename
          title
          price
          priceGbp
          cadence
          summary
        }
        bestFor
        revisions
      }
      carePlans {
        __typename
        title
        price
        priceGbp
        cadence
        summary
      }
      addOns {
        __typename
        label
        price
        priceGbp
        note
      }
    }
    customLabel
    customDescription
    customCtaLabel
    customCtaHref
    labels {
      __typename
      mostPopular
      bestForPrefix
      revisionsPrefix
      careLabel
      careHeading
      careDescription
      maintenanceLabel
      maintenanceHeading
      maintenanceDescription
      addOnsLabel
      addOnsHeading
      addOnsDescription
    }
  }
  ... on PageTestimonials {
    seo {
      __typename
      title
      description
    }
    heroLabel
    heading
    subtext
    emptyMessage
    testimonials {
      __typename
      quote
      name
      role
      company
    }
  }
  ... on PageFaq {
    seo {
      __typename
      title
      description
    }
    label
    faqHeading
    faqSubtext
    faqItems {
      __typename
      question
      answer
    }
    viewAllLabel
    previousLabel
    nextLabel
  }
  ... on PageProjects {
    caseStudyLabel
    siteLinkLabel
    seo {
      __typename
      title
      description
    }
    heroLabel
    heroTitleLine1
    heroTitleLine2
    heroDescription
    caseStudy {
      __typename
      backLabel
      visitSiteLabel
      detailsHeading
      yearLabel
      categoryLabel
      roleLabel
      defaultRole
      liveSiteLabel
      viewSiteLabel
      techStackLabel
      overviewTitle
      challengeTitle
      strategyTitle
      solutionTitle
      emptySectionText
      galleryLabel
      notFoundHeading
      notFoundCtaLabel
    }
  }
  ... on PageBookCall {
    seo {
      __typename
      title
      description
    }
    label
    heading
    description
    highlights {
      __typename
      title
      description
      icon
    }
    scopeHeading
    scopeDescription
    scopeCtaLabel
    formHeading
    timezoneLabel
    submitLabel
    submittingLabel
    dateLabel
    weekdaysLabel
    timeLabel
    nameLabel
    emailLabel
    companyLabel
    errorMessage
    confirmation {
      __typename
      label
      heading
      description
      slotLabel
      slotJoiner
      referenceLabel
      homeCtaLabel
      projectCtaLabel
    }
  }
  ... on PageStartProject {
    seo {
      __typename
      title
      description
    }
    steps {
      __typename
      label
      title
      intro
    }
    labels {
      __typename
      nameLabel
      companyLabel
      emailLabel
      phoneLabel
      reviewServiceHeading
      reviewContactHeading
      reviewBriefHeading
      deliveryPrefix
      notProvided
      notSelected
      summaryHeading
      summaryServiceLabel
      summaryPackageLabel
      privacyHeading
      privacyText
      progressLabel
      stepCounter
      backLabel
      continueLabel
      submitLabel
      submittingLabel
      errorMessage
    }
    confirmation {
      __typename
      label
      heading
      description
      contactPrompt
      homeCtaLabel
    }
  }
  ... on PageWalkthrough {
    seo {
      __typename
      title
      description
    }
    navigationItems {
      __typename
      label
      icon
    }
    statusLabel
    statusText
    label
    heading
    description
    primaryCtaLabel
    secondaryCtaLabel
    todayLabel
    todayBadge
    activityItems
    outcomeLabel
    steps {
      __typename
      eyebrow
      title
      description
      outcome
      icon
    }
    closingHeading
    closingDescription
    closingCtaLabel
  }
  ... on PageLegal {
    seo {
      __typename
      title
      description
    }
    title
    slug
    heroLabel
    intro
    lastUpdated
    sections {
      __typename
      title
      body
    }
  }
  ... on PageNotFound {
    heading
    description
    ctaLabel
  }
}
    `;
export const SiteSettingsPartsFragmentDoc = gql`
    fragment SiteSettingsParts on SiteSettings {
  __typename
  email
  phone
  phoneLink
  address
  copyright
  contactHeadingLine1
  contactHeadingLine2
  scrollText
  loaderMotto
  socials {
    __typename
    name
    url
    openInNewTab
  }
  newsletterLabel
  newsletterHeading
  newsletterDescription
  newsletterButtonLabel
  newsletterConsent
  footerNewsletterHeading
  footerNewsletterDescription
  newsletterSuccessHeading
  newsletterSuccessDescription
  navigation {
    __typename
    ctaLabel
    ctaShortLabel
    links {
      __typename
      label
      href
      activePaths
      hasServicesMenu
      showOnDesktop
      showOnMobile
    }
    servicesMenu {
      __typename
      overviewLabel
      overviewDescription
      items {
        __typename
        label
        href
        description
        category
        icon
      }
    }
    mobileTranslateLabel
    mobileConnectLabel
  }
  footer {
    __typename
    label
    ctaLabel
    reachUsLabel
    exploreLabel
    exploreLinks {
      __typename
      label
      url
    }
    servicesLabel
    serviceLinks {
      __typename
      label
      url
    }
    followLabel
  }
  footerLinks {
    __typename
    label
    url
  }
  projectCta {
    __typename
    imageLabel
    slotLabel
    heading
    description
    ctaLabel
  }
  team {
    __typename
    heading
    description
    members {
      __typename
      name
      role
      image
      order
    }
  }
  cookies {
    __typename
    bannerLabel
    bannerHeading
    bannerDescription
    settingsButtonLabel
    rejectButtonLabel
    acceptButtonLabel
    triggerLabel
    panelLabel
    panelHeading
    panelDescription
    necessaryTitle
    necessaryDescription
    alwaysOnLabel
    analyticsTitle
    analyticsDescription
    analyticsOnLabel
    analyticsOffLabel
    cancelLabel
    rejectOptionalLabel
    saveLabel
  }
  partners {
    __typename
    partnersLabel
    trustHeading
    trustDescription
    ctaLabel
    proofPoints {
      __typename
      value
      label
    }
    partners {
      __typename
      name
      url
    }
  }
  business {
    __typename
    description
    locality
    countryCode
    keywords
  }
  contactForm {
    __typename
    eyebrow
    heading
    intro
    nameLabel
    surnameLabel
    emailLabel
    messageLabel
    submitLabel
    sendingLabel
    successHeading
    successMessage
    closeLabel
    errorMessage
  }
  errorPage {
    __typename
    heading
    message
    retryLabel
    reloadLabel
  }
  newsletterEmailLabel
  newsletterEmailPlaceholder
  newsletterSubmittingLabel
}
    `;
export const ProjectPartsFragmentDoc = gql`
    fragment ProjectParts on Project {
  __typename
  title
  slug
  category
  techStack
  image
  year
  role
  order
  featuredOnHome
  description
  fullDescription
  overview
  overviewImage
  challenge
  challengeImage
  strategy
  strategyImage
  solution
  solutionImage
  gallery
  siteUrl
}
    `;
export const PageDocument = gql`
    query page($relativePath: String!) {
  page(relativePath: $relativePath) {
    ... on Document {
      _sys {
        filename
        basename
        hasReferences
        breadcrumbs
        path
        relativePath
        extension
      }
      id
    }
    ...PageParts
  }
}
    ${PagePartsFragmentDoc}`;
export const PageConnectionDocument = gql`
    query pageConnection($before: String, $after: String, $first: Float, $last: Float, $sort: String, $filter: PageFilter) {
  pageConnection(
    before: $before
    after: $after
    first: $first
    last: $last
    sort: $sort
    filter: $filter
  ) {
    pageInfo {
      hasPreviousPage
      hasNextPage
      startCursor
      endCursor
    }
    totalCount
    edges {
      cursor
      node {
        ... on Document {
          _sys {
            filename
            basename
            hasReferences
            breadcrumbs
            path
            relativePath
            extension
          }
          id
        }
        ...PageParts
      }
    }
  }
}
    ${PagePartsFragmentDoc}`;
export const SiteSettingsDocument = gql`
    query siteSettings($relativePath: String!) {
  siteSettings(relativePath: $relativePath) {
    ... on Document {
      _sys {
        filename
        basename
        hasReferences
        breadcrumbs
        path
        relativePath
        extension
      }
      id
    }
    ...SiteSettingsParts
  }
}
    ${SiteSettingsPartsFragmentDoc}`;
export const SiteSettingsConnectionDocument = gql`
    query siteSettingsConnection($before: String, $after: String, $first: Float, $last: Float, $sort: String, $filter: SiteSettingsFilter) {
  siteSettingsConnection(
    before: $before
    after: $after
    first: $first
    last: $last
    sort: $sort
    filter: $filter
  ) {
    pageInfo {
      hasPreviousPage
      hasNextPage
      startCursor
      endCursor
    }
    totalCount
    edges {
      cursor
      node {
        ... on Document {
          _sys {
            filename
            basename
            hasReferences
            breadcrumbs
            path
            relativePath
            extension
          }
          id
        }
        ...SiteSettingsParts
      }
    }
  }
}
    ${SiteSettingsPartsFragmentDoc}`;
export const ProjectDocument = gql`
    query project($relativePath: String!) {
  project(relativePath: $relativePath) {
    ... on Document {
      _sys {
        filename
        basename
        hasReferences
        breadcrumbs
        path
        relativePath
        extension
      }
      id
    }
    ...ProjectParts
  }
}
    ${ProjectPartsFragmentDoc}`;
export const ProjectConnectionDocument = gql`
    query projectConnection($before: String, $after: String, $first: Float, $last: Float, $sort: String, $filter: ProjectFilter) {
  projectConnection(
    before: $before
    after: $after
    first: $first
    last: $last
    sort: $sort
    filter: $filter
  ) {
    pageInfo {
      hasPreviousPage
      hasNextPage
      startCursor
      endCursor
    }
    totalCount
    edges {
      cursor
      node {
        ... on Document {
          _sys {
            filename
            basename
            hasReferences
            breadcrumbs
            path
            relativePath
            extension
          }
          id
        }
        ...ProjectParts
      }
    }
  }
}
    ${ProjectPartsFragmentDoc}`;
export function getSdk(requester) {
  return {
    page(variables, options) {
      return requester(PageDocument, variables, options);
    },
    pageConnection(variables, options) {
      return requester(PageConnectionDocument, variables, options);
    },
    siteSettings(variables, options) {
      return requester(SiteSettingsDocument, variables, options);
    },
    siteSettingsConnection(variables, options) {
      return requester(SiteSettingsConnectionDocument, variables, options);
    },
    project(variables, options) {
      return requester(ProjectDocument, variables, options);
    },
    projectConnection(variables, options) {
      return requester(ProjectConnectionDocument, variables, options);
    }
  };
}
import { createClient } from "tinacms/dist/client";
const generateRequester = (client) => {
  const requester = async (doc, vars, options) => {
    let url = client.apiUrl;
    if (options?.branch) {
      const index = client.apiUrl.lastIndexOf("/");
      url = client.apiUrl.substring(0, index + 1) + options.branch;
    }
    const data = await client.request({
      query: doc,
      variables: vars,
      url
    }, options);
    return { data: data?.data, errors: data?.errors, query: doc, variables: vars || {} };
  };
  return requester;
};
export const ExperimentalGetTinaClient = () => getSdk(
  generateRequester(
    createClient({
      url: "http://localhost:4001/graphql",
      queries
    })
  )
);
export const queries = (client) => {
  const requester = generateRequester(client);
  return getSdk(requester);
};
