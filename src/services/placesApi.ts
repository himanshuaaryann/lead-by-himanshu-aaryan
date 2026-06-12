import { Business } from '../types';
import { calculateLeadScore } from '../utils/leadScore';

const PLACES_API_BASE = 'https://places.googleapis.com/v1/places:searchText';

const FIELD_MASK = [
  'places.id',
  'places.displayName',
  'places.formattedAddress',
  'places.addressComponents',
  'places.location',
  'places.rating',
  'places.userRatingCount',
  'places.websiteUri',
  'places.internationalPhoneNumber',
  'places.nationalPhoneNumber',
  'places.googleMapsUri',
  'places.primaryType',
  'places.primaryTypeDisplayName',
  'places.types',
  'places.businessStatus',
  'places.regularOpeningHours',
  'places.photos',
  'nextPageToken',
].join(',');

function extractAddressComponent(
  components: Array<{ longText: string; shortText: string; types: string[] }>,
  type: string
): string | undefined {
  return components?.find(c => c.types?.includes(type))?.longText;
}

function mapPlaceToBusinessGoogleNew(place: Record<string, unknown>): Business {
  const addressComponents = (place.addressComponents as Array<{ longText: string; shortText: string; types: string[] }>) || [];

  const city =
    extractAddressComponent(addressComponents, 'locality') ||
    extractAddressComponent(addressComponents, 'administrative_area_level_2') ||
    extractAddressComponent(addressComponents, 'sublocality_level_1');

  const state = extractAddressComponent(addressComponents, 'administrative_area_level_1');
  const country = extractAddressComponent(addressComponents, 'country');
  const postalCode = extractAddressComponent(addressComponents, 'postal_code');

  const location = place.location as { latitude?: number; longitude?: number } | undefined;
  const displayName = place.displayName as { text?: string } | undefined;
  const primaryTypeDisplayName = place.primaryTypeDisplayName as { text?: string } | undefined;
  const photos = place.photos as Array<{ name?: string }> | undefined;

  let photoUrl: string | undefined;
  if (photos && photos.length > 0 && photos[0].name) {
    // We don't have a key to fetch photos without backend, skip
    photoUrl = undefined;
  }

  const website = place.websiteUri as string | undefined;
  const phone =
    (place.internationalPhoneNumber as string | undefined) ||
    (place.nationalPhoneNumber as string | undefined);

  const placeId = place.id as string | undefined;
  const mapsUri = (place.googleMapsUri as string | undefined) ||
    (placeId ? `https://maps.google.com/?cid=${placeId}` : undefined);

  const types = (place.types as string[]) || [];
  const category = primaryTypeDisplayName?.text ||
    (place.primaryType as string | undefined)?.replace(/_/g, ' ') ||
    (types[0] || 'Business').replace(/_/g, ' ');

  const business: Business = {
    id: placeId || Math.random().toString(36),
    name: displayName?.text || 'Unknown Business',
    phone: phone || undefined,
    website: website || undefined,
    address: (place.formattedAddress as string | undefined) || undefined,
    city,
    state,
    country,
    postalCode,
    rating: typeof place.rating === 'number' ? place.rating : undefined,
    reviewCount: typeof place.userRatingCount === 'number' ? place.userRatingCount : undefined,
    googleMapsUrl: mapsUri,
    category,
    categories: types.map((t: string) => t.replace(/_/g, ' ')),
    latitude: location?.latitude,
    longitude: location?.longitude,
    email: undefined,
    socialMedia: undefined,
    businessStatus: (place.businessStatus as string | undefined) || 'OPERATIONAL',
    placeId,
    photoUrl,
    priceLevel: typeof place.priceLevel === 'number' ? place.priceLevel : undefined,
  };

  business.leadScore = calculateLeadScore(business);
  return business;
}

export interface SearchResult {
  businesses: Business[];
  nextPageToken?: string;
  total: number;
  error?: string;
}

export async function searchBusinesses(
  query: string,
  apiKey: string,
  pageToken?: string,
  pageSize = 20
): Promise<SearchResult> {
  if (!apiKey || apiKey.trim() === '') {
    return {
      businesses: [],
      total: 0,
      error: 'API key is required. Please enter your Google Places API key in the settings.',
    };
  }

  const body: Record<string, unknown> = {
    textQuery: query,
    pageSize: Math.min(pageSize, 20),
    languageCode: 'en',
  };

  if (pageToken) {
    body.pageToken = pageToken;
  }

  try {
    const response = await fetch(PLACES_API_BASE, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': FIELD_MASK,
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      const errorMsg =
        (errorData as { error?: { message?: string } })?.error?.message ||
        `API Error: ${response.status} ${response.statusText}`;
      return { businesses: [], total: 0, error: errorMsg };
    }

    const data = await response.json() as {
      places?: Record<string, unknown>[];
      nextPageToken?: string;
    };

    const places = data.places || [];
    const businesses = places.map(mapPlaceToBusinessGoogleNew);

    return {
      businesses,
      nextPageToken: data.nextPageToken,
      total: businesses.length,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown network error';
    return {
      businesses: [],
      total: 0,
      error: `Network error: ${message}. Check your API key and network connection.`,
    };
  }
}
