export type RecommendationAudience = 'everyone' | 'children' | 'elderly' | 'respiratory';

export interface Recommendation {
  id: string;
  title: string;
  detail: string;
  category: 'indoor' | 'outdoor' | 'commuting' | 'family' | 'energy';
  priority: 'high' | 'medium' | 'low';
  audience: RecommendationAudience[];
  /** Only surfaced when the household owns an air purifier. */
  requiresAirPurifier?: boolean;
}
