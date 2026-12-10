export interface PackingListItem {
  name: string;
  quantity: string;
  icon?: 'robot' | 'battery' | 'certificate' | 'warranty' | 'list' | 'toolkit' | 'controller' | 'charger';
}

export interface RobotVersion {
  id: string;
  parentProductId?: string;
  slug?: string;
  name: string;
  price?: string;
  tagline?: string;
  heroSubtitle?: string;
  overview?: string;
  heroImg?: string;
  heroVideo?: string;
  heroVideos?: Array<{ title?: string; url: string }>;
  gallery?: string[];
  specs?: ProductSpec[];
  specRows?: SpecRowItem[];
  features?: ProductFeature[];
  packingList?: PackingListItem[];
  buyButtonConfig?: BuyNowButtonConfig;
  brochureUrl?: string;
  documentationNote?: string;
  configurationNote?: string;
  enquirySubject?: string;
  published?: boolean;
  isDefault?: boolean;
  isDemo?: boolean;
  order?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductFeature {
  title: string;
  description: string;
  img?: string;
}

export interface HardwareModule {
  title: string;
  subtitle: string;
  desc: string;
  img: string;
}

export interface ApplicationScenario {
  title: string;
  subtitle: string;
  desc: string;
  img: string;
}

export interface SpecRowItem {
  category: string;
  item: string;
  value: string;
}

export interface YouTubeVideoSlide {
  id: string; // youtube video id (e.g. "7zI3u19q_e0" or full URL)
  title: string;
  subtitle?: string;
  description: string;
  categoryTag?: string;
  category?: string;
}

export interface CustomProductStyles {
  fontFamily?: string;
  primaryColor?: string; // e.g. "#0062c5"
  backgroundColor?: string;
  heroTextColor?: string;
  headingSize?: 'normal' | 'large' | 'huge';
}

export interface MatchingComponentItem {
  label: string;
  value: string;
}

export interface FeatureVideoSlide {
  title: string;
  video?: string;
  image?: string;
  tags: string[];
}

export interface BuyNowButtonConfig {
  label?: string;
  width?: number;
  height?: number;
  fontSize?: number;
  fontWeight?: number;
  textColor?: string;
  innerBgColor?: string;
  borderThickness?: number;
  borderRadius?: number;
  opacity?: number;
  shadowIntensity?: number;
  defaultSpeed?: number;
  hoverSpeed?: number;
  enableRipple?: boolean;
  enableHover?: boolean;
  zIndex?: number;
  tabletPosX?: number;
  tabletPosY?: number;
  mobilePosX?: number;
  mobilePosY?: number;
  purchaseAction?: 'modal' | 'url' | 'whatsapp' | 'contact';
  purchaseUrl?: string;
  shaderRepetition?: number;
  shaderSoftness?: number;
  shaderShiftRed?: number;
  shaderShiftBlue?: number;
  shaderDistortion?: number;
  shaderContour?: number;
  shaderAngle?: number;
  shaderScale?: number;
}

export interface ProductData {
  id: string;
  slug?: string;
  name: string;
  series: string;
  tagline: string;
  heroSubtitle: string;
  heroImg: string;
  heroBannerBg?: string;
  heroVideo?: string;
  heroVideos?: Array<{ title?: string; url: string }>;
  cinematicHeading?: string;
  cinematicSubheading?: string;
  cinematicDesc?: string;
  cinematicImg?: string;
  cinematicVideo?: string;
  featureSlides?: FeatureVideoSlide[];
  cinematicMetrics?: { value: string; label: string }[];
  manipulationHeading?: string;
  manipulationSubtitle?: string;
  manipulationDesc?: string;
  manipulationImg?: string;
  manipulationFeatures?: string[];
  interactionHeading?: string;
  interactionSubtitle?: string;
  interactionDesc?: string;
  interactionImg?: string;
  interactionBubbles?: { title: string; text: string }[];
  matchingListTitle?: string;
  matchingListDesc?: string;
  matchingListImg?: string;
  matchingListChips?: MatchingComponentItem[];
  hardwareModules?: HardwareModule[];
  applicationScenarios?: ApplicationScenario[];
  specRows?: SpecRowItem[];
  youtubeVideos?: YouTubeVideoSlide[];
  buySectionImage?: string;
  buyButtonText?: string;
  buySectionEnabled?: boolean;
  buySectionBgZoom?: number;
  buySectionBgPosY?: number;
  buyButtonPosX?: number;
  buyButtonPosY?: number;
  buyButtonScale?: number;
  buyButtonVisible?: boolean;
  buyButtonConfig?: BuyNowButtonConfig;
  customStyles?: CustomProductStyles;
  overview: string;
  specs: ProductSpec[];
  features: ProductFeature[];
  applications: { title: string; desc: string; img?: string }[];
  gallery: string[];
  packingList?: PackingListItem[];
  price?: string;
  brochureUrl?: string;
  documentationNote?: string;
  configurationNote?: string;
  enquirySubject?: string;
  versions?: RobotVersion[];
}

export interface NewsArticle {
  id: string;
  title: string;
  date: string;
  category: string;
  summary: string;
  img: string;
  content: {
    sectionHeading: string;
    body: string[];
  }[];
}

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  company: string;
  productInterest?: string;
  industry?: string;
  message: string;
}

export interface EventRegistrationData {
  eventSlug: string;
  name: string;
  email: string;
  company: string;
  title: string;
  attendMode: string;
}

export interface NavProductItem {
  title: string;
  href: string;
  img?: string;
  tag?: string;
}

export interface NavColumn {
  heading: string;
  items: NavProductItem[];
  viewAllHref?: string;
  viewAllLabel?: string;
}
