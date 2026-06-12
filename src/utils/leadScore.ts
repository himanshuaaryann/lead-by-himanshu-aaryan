import { Business } from '../types';

export function calculateLeadScore(business: Business): number {
  let score = 0;

  // No website — highest signal (up to 35 points)
  if (!business.website) {
    score += 35;
  } else {
    score += 0;
  }

  // Low rating (up to 20 points)
  if (business.rating !== undefined) {
    if (business.rating < 2) score += 20;
    else if (business.rating < 3) score += 15;
    else if (business.rating < 3.5) score += 10;
    else if (business.rating < 4) score += 5;
    else score += 0;
  } else {
    score += 10; // Unknown rating is somewhat of an opportunity
  }

  // High review count with no website (up to 20 points)
  if (business.reviewCount !== undefined) {
    if (!business.website) {
      if (business.reviewCount > 500) score += 20;
      else if (business.reviewCount > 200) score += 16;
      else if (business.reviewCount > 100) score += 12;
      else if (business.reviewCount > 50) score += 8;
      else if (business.reviewCount > 10) score += 4;
    } else {
      if (business.reviewCount > 200) score += 5;
      else if (business.reviewCount > 50) score += 3;
    }
  }

  // Missing phone (up to 10 points)
  if (!business.phone) {
    score += 10;
  }

  // Missing email (up to 5 points)
  if (!business.email) {
    score += 5;
  }

  // No social media (up to 5 points)
  const hasSocial = business.socialMedia && (
    business.socialMedia.facebook ||
    business.socialMedia.instagram ||
    business.socialMedia.twitter ||
    business.socialMedia.linkedin
  );
  if (!hasSocial) {
    score += 5;
  }

  // Cap at 100
  return Math.min(100, Math.round(score));
}

export function getLeadScoreColor(score: number): string {
  if (score >= 80) return 'text-red-400';
  if (score >= 60) return 'text-orange-400';
  if (score >= 40) return 'text-yellow-400';
  return 'text-green-400';
}

export function getLeadScoreBg(score: number): string {
  if (score >= 80) return 'bg-red-500/20 border-red-500/40';
  if (score >= 60) return 'bg-orange-500/20 border-orange-500/40';
  if (score >= 40) return 'bg-yellow-500/20 border-yellow-500/40';
  return 'bg-green-500/20 border-green-500/40';
}

export function getLeadScoreLabel(score: number): string {
  if (score >= 80) return 'Hot Lead';
  if (score >= 60) return 'Warm Lead';
  if (score >= 40) return 'Potential';
  return 'Low Priority';
}
