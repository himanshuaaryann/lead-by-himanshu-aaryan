import { Business, SearchFilters } from '../types';

export function applyFilters(businesses: Business[], filters: SearchFilters): Business[] {
  let results = [...businesses];

  // Website filters
  if (filters.hasWebsite) {
    results = results.filter(b => !!b.website);
  }
  if (filters.noWebsite) {
    results = results.filter(b => !b.website);
  }

  // Rating filters
  if (filters.ratingBelow !== undefined) {
    results = results.filter(b => b.rating !== undefined && b.rating < filters.ratingBelow!);
  }
  if (filters.ratingAbove !== undefined) {
    results = results.filter(b => b.rating !== undefined && b.rating >= filters.ratingAbove!);
  }

  // Reviews filters
  if (filters.reviewsLessThan !== undefined) {
    results = results.filter(b => b.reviewCount !== undefined && b.reviewCount < filters.reviewsLessThan!);
  }

  // Contact filters
  if (filters.phoneAvailable) {
    results = results.filter(b => !!b.phone);
  }
  if (filters.phoneMissing) {
    results = results.filter(b => !b.phone);
  }
  if (filters.emailAvailable) {
    results = results.filter(b => !!b.email);
  }
  if (filters.emailMissing) {
    results = results.filter(b => !b.email);
  }

  // Location filters
  if (filters.country) {
    const q = filters.country.toLowerCase();
    results = results.filter(b => b.country?.toLowerCase().includes(q));
  }
  if (filters.state) {
    const q = filters.state.toLowerCase();
    results = results.filter(b => b.state?.toLowerCase().includes(q));
  }
  if (filters.city) {
    const q = filters.city.toLowerCase();
    results = results.filter(b => b.city?.toLowerCase().includes(q));
  }
  if (filters.postalCode) {
    results = results.filter(b => b.postalCode?.includes(filters.postalCode!));
  }

  // Lead opportunity composite filters
  if (filters.noWebsiteRatingBelow4) {
    results = results.filter(b => !b.website && b.rating !== undefined && b.rating < 4);
  }
  if (filters.noWebsiteReviewsAbove50) {
    results = results.filter(b => !b.website && b.reviewCount !== undefined && b.reviewCount > 50);
  }
  if (filters.noWebsitePhoneAvailable) {
    results = results.filter(b => !b.website && !!b.phone);
  }
  if (filters.missingContactInfo) {
    results = results.filter(b => !b.phone || !b.email);
  }

  // Category filter
  if (filters.category) {
    const q = filters.category.toLowerCase();
    results = results.filter(b =>
      b.category?.toLowerCase().includes(q) ||
      b.categories?.some(c => c.toLowerCase().includes(q))
    );
  }

  // Sort
  if (filters.sortBy) {
    switch (filters.sortBy) {
      case 'rating_asc':
        results.sort((a, b) => (a.rating ?? 0) - (b.rating ?? 0));
        break;
      case 'rating_desc':
        results.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
        break;
      case 'reviews_asc':
        results.sort((a, b) => (a.reviewCount ?? 0) - (b.reviewCount ?? 0));
        break;
      case 'reviews_desc':
        results.sort((a, b) => (b.reviewCount ?? 0) - (a.reviewCount ?? 0));
        break;
      case 'lead_score_desc':
        results.sort((a, b) => (b.leadScore ?? 0) - (a.leadScore ?? 0));
        break;
      case 'name_asc':
        results.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }
  }

  return results;
}

export function getDashboardStats(businesses: Business[]) {
  const withWebsite = businesses.filter(b => !!b.website).length;
  const withoutWebsite = businesses.filter(b => !b.website).length;
  const withPhone = businesses.filter(b => !!b.phone).length;
  const withEmail = businesses.filter(b => !!b.email).length;
  const highLeadScore = businesses.filter(b => (b.leadScore ?? 0) >= 70).length;

  const ratings = businesses.filter(b => b.rating !== undefined).map(b => b.rating!);
  const avgRating = ratings.length > 0
    ? Math.round((ratings.reduce((a, b) => a + b, 0) / ratings.length) * 10) / 10
    : 0;

  const cityCounts: Record<string, number> = {};
  businesses.forEach(b => {
    if (b.city) {
      cityCounts[b.city] = (cityCounts[b.city] || 0) + 1;
    }
  });
  const topCities = Object.entries(cityCounts)
    .map(([city, count]) => ({ city, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  return {
    totalBusinesses: businesses.length,
    withWebsite,
    withoutWebsite,
    avgRating,
    topCities,
    exportCount: 0,
    withPhone,
    withEmail,
    highLeadScore,
  };
}
