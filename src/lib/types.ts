export interface SiteVideoUrls {
  heroCinematic: string;
  locationMapTour: string;
  signatureCraft: string;
}

export interface SiteSocialLinks {
  facebook?: string;
  instagram?: string;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  subline: string;
  address: string;
  neighborhood: string;
  city: string;
  country: string;
  postalCode: string;
  phone: string;
  phoneHref: string;
  email: string;
  hoursWeekday: string;
  hoursSunday: string;
  rating: number;
  reviewCount: number;
  mapsUrl: string;
  coordinates: {
    lat: number;
    lng: number;
  };
  priceRange: string;
  logoUrl?: string;
  socialLinks?: SiteSocialLinks;
  videoUrls?: SiteVideoUrls;
}

export interface HeroSlide {
  id: number;
  slug: string;
  eyebrowKo: string;
  title: string;
  subtitle: string | null;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  storageKey: string | null;
  imageUrl: string;
  imageAlt: string;
  videoUrl?: string | null;
  posterUrl?: string | null;
  sortOrder: number;
  isActive?: boolean;
}

export interface MenuCategory {
  id: number;
  slug: string;
  name: string;
  nameKo: string;
  description: string | null;
  sortOrder: number;
  isActive?: boolean;
}

export interface MenuItem {
  id: number;
  categoryId: number;
  categorySlug: string;
  categoryName: string;
  slug: string;
  name: string;
  nameKo: string;
  description: string;
  priceRon: number;
  weightGrams: number | null;
  spiceLevel: number;
  dietaryTags: string[];
  isSignature: boolean;
  isAvailable?: boolean;
  storageKey: string | null;
  imageUrl: string | null;
  imageAlt: string | null;
  sortOrder: number;
}

export interface Testimonial {
  id: number;
  authorName: string;
  source: string;
  rating: number;
  quote: string;
  visitType: string | null;
  isFeatured?: boolean;
  sortOrder?: number;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string;
  sortOrder?: number;
  isActive?: boolean;
}

export interface ReservationRecord {
  id: number;
  confirmationCode: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string;
  partySize: number;
  reservationDate: string;
  reservationTime: string;
  seatingPreference: string;
  specialRequests: string | null;
  status: string;
  createdAt: string;
}

export interface MediaAsset {
  id: number;
  storageKey: string;
  secureUrl: string;
  width: number | null;
  height: number | null;
  format: string | null;
  altText: string;
  folder: string;
  createdAt: string;
}
