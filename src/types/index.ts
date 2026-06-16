export type UserRole = 'visitor' | 'citizen' | 'artist' | 'admin';

export type PerformanceCategory = 'music' | 'performance' | 'painting';

export type PerformanceStatus = 'pending' | 'approved' | 'rejected' | 'ongoing' | 'completed';

export type TimeSlot = 'morning' | 'afternoon' | 'evening' | 'all';

export interface PerformanceSpot {
  id: string;
  name: string;
  area: string;
  address: string;
  x: number;
  y: number;
  category: PerformanceCategory;
  status: 'available' | 'occupied' | 'maintenance';
  capacity: number;
}

export interface Artist {
  id: string;
  name: string;
  avatar: string;
  category: PerformanceCategory;
  type: string;
  description: string;
  followers: number;
  rating: number;
  reviewCount: number;
  tags: string[];
  videoThumbnails: string[];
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
  isFavorited?: boolean;
  hasReminder?: boolean;
}

export interface Review {
  id: string;
  performanceId: string;
  artistId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  content: string;
  createdAt: string;
  likes: number;
}

export interface Tip {
  id: string;
  performanceId: string;
  userName: string;
  amount: number;
  flowerType: string;
  message: string;
  createdAt: string;
}

export interface AreaStats {
  name: string;
  utilization: number;
  performances: number;
}

export interface CategoryStats {
  name: string;
  value: number;
  color: string;
}

export interface ArtistRanking {
  rank: number;
  artistId: string;
  artistName: string;
  performances: number;
  rating: number;
}

export interface WordCloudItem {
  text: string;
  value: number;
}
