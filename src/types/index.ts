export interface Business {
  id: string;
  name: string;
  phone?: string;
  website?: string;
  address?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  rating?: number;
  reviewCount?: number;
  googleMapsUrl?: string;
  category?: string;
  categories?: string[];
  latitude?: number;
  longitude?: number;
  email?: string;
  socialMedia?: {
    facebook?: string;
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  businessStatus?: string;
  leadScore?: number;
  placeId?: string;
  openingHours?: string[];
  photoUrl?: string;
  priceLevel?: number;
  distanceMeters?: number;
}

export interface SearchFilters {
  // Website filters
  hasWebsite?: boolean;
  noWebsite?: boolean;
  
  // Rating filters
  ratingBelow?: number;
  ratingAbove?: number;
  
  // Reviews filters
  reviewsLessThan?: number;
  
  // Sort
  sortBy?: 'rating_asc' | 'rating_desc' | 'reviews_asc' | 'reviews_desc' | 'lead_score_desc' | 'name_asc';
  
  // Contact filters
  phoneAvailable?: boolean;
  phoneMissing?: boolean;
  emailAvailable?: boolean;
  emailMissing?: boolean;
  
  // Location filters
  country?: string;
  state?: string;
  city?: string;
  radius?: number;
  postalCode?: string;
  
  // Lead opportunity filters
  noWebsiteRatingBelow4?: boolean;
  noWebsiteReviewsAbove50?: boolean;
  noWebsitePhoneAvailable?: boolean;
  missingContactInfo?: boolean;
  
  // Category filter
  category?: string;
}

export interface SearchState {
  query: string;
  results: Business[];
  filteredResults: Business[];
  isLoading: boolean;
  error: string | null;
  totalFound: number;
  currentPage: number;
  nextPageToken?: string;
  hasMore: boolean;
  searchHistory: string[];
}

export interface DashboardStats {
  totalBusinesses: number;
  withWebsite: number;
  withoutWebsite: number;
  avgRating: number;
  topCities: { city: string; count: number }[];
  exportCount: number;
  withPhone: number;
  withEmail: number;
  highLeadScore: number;
}

export interface ApiConfig {
  googleApiKey: string;
}
