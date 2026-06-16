export type UserRole = 'visitor' | 'citizen' | 'artist' | 'admin';

export type PerformanceCategory = 'music' | 'performance' | 'painting';

export type PerformanceStatus = 'pending' | 'approved' | 'rejected' | 'ongoing' | 'completed';

export type TimeSlot = 'morning' | 'afternoon' | 'evening' | 'all';

export type SpotStatus = 'available' | 'occupied' | 'maintenance' | 'disabled';

export type ApplicationStep = 'basic' | 'schedule' | 'content' | 'confirm';

export interface PerformanceSpot {
  id: string;
  name: string;
  area: string;
  address: string;
  x: number;
  y: number;
  category: PerformanceCategory;
  status: SpotStatus;
  capacity: number;
  description?: string;
  images?: string[];
  facilities?: string[];
  createdAt?: string;
}

export interface PortfolioItem {
  id: string;
  artistId: string;
  type: 'video' | 'image' | 'text';
  title: string;
  url?: string;
  thumbnail?: string;
  description?: string;
  createdAt: string;
}

export interface Artist {
  id: string;
  name: string;
  avatar: string;
  category: PerformanceCategory;
  type: string;
  description: string;
  followers: number;
  likes: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  videoThumbnails: string[];
  certificationStatus?: 'pending' | 'approved' | 'rejected' | 'none';
  isBlacklisted?: boolean;
  isRecommended?: boolean;
  last30DaysPerformances?: number;
  reviewSummary?: {
    avgRating: number;
    totalReviews: number;
    ratingDistribution: number[];
    topTags: string[];
  };
  portfolio?: PortfolioItem[];
}

export interface Performance {
  id: string;
  artistId: string;
  spotId: string;
  date: string;
  startTime: string;
  endTime: string;
  type: string;
  category: PerformanceCategory;
  status: PerformanceStatus;
  equipment: string[];
  description: string;
  likes: number;
  views?: number;
  tipsTotal?: number;
  isFavorited?: boolean;
  hasReminder?: boolean;
  distance?: number;
  heat?: number;
  createdAt?: string;
  rejectReason?: string;
}

export interface DraftApplication {
  id: string;
  artistId: string;
  currentStep: ApplicationStep;
  data: Partial<{
    spotId: string;
    date: string;
    startTime: string;
    endTime: string;
    category: PerformanceCategory;
    type: string;
    description: string;
    equipment: string[];
  }>;
  updatedAt: string;
}

export interface Review {
  id: string;
  performanceId: string;
  artistId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  content: string;
  images?: string[];
  tags?: string[];
  createdAt: string;
  likes: number;
  isLiked?: boolean;
}

export interface Tip {
  id: string;
  performanceId: string;
  artistId: string;
  userName: string;
  userAvatar?: string;
  amount: number;
  flowerType: string;
  flowerEmoji?: string;
  message: string;
  createdAt: string;
}

export interface FlowerCoinRecord {
  id: string;
  type: 'recharge' | 'tip' | 'refund' | 'reward';
  amount: number;
  balanceAfter: number;
  description: string;
  relatedId?: string;
  createdAt: string;
}

export interface CitizenProfile {
  id: string;
  name: string;
  avatar: string;
  flowerCoinBalance: number;
  totalTips: number;
  favoriteCount: number;
  reviewCount: number;
}

export interface OperationLog {
  id: string;
  operatorId: string;
  operatorName: string;
  action: string;
  targetType: string;
  targetId: string;
  targetName?: string;
  detail?: string;
  createdAt: string;
}

export interface ApprovalRecord {
  id: string;
  performanceId: string;
  approverId: string;
  approverName: string;
  action: 'approve' | 'reject';
  reason?: string;
  createdAt: string;
}

export interface SortOption {
  value: 'distance' | 'heat' | 'rating' | 'time';
  label: string;
}

export interface AreaStats {
  name: string;
  utilization: number;
  performances: number;
  weekOnWeek?: number;
  monthOnMonth?: number;
  yearOnYear?: number;
}

export interface CategoryStats {
  name: string;
  value: number;
  color: string;
  trend?: number;
}

export interface TimeSlotStats {
  slot: string;
  performances: number;
  utilization: number;
}

export interface ArtistRanking {
  rank: number;
  artistId: string;
  artistName: string;
  performances: number;
  rating: number;
  trend?: number;
}

export interface SpotRanking {
  rank: number;
  spotId: string;
  spotName: string;
  area: string;
  utilization: number;
  performances: number;
}

export interface WordCloudItem {
  text: string;
  value: number;
}

export interface TrendData {
  period: string;
  performances: number;
  audience: number;
  tips: number;
}

export interface RankingsData {
  artists: ArtistRanking[];
  spots: SpotRanking[];
  hotWords: WordCloudItem[];
}

export interface ExportOptions {
  format: 'csv' | 'image';
  type: 'performances' | 'artists' | 'spots' | 'stats';
  dateRange?: { start: string; end: string };
}
