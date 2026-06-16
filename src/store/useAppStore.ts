import { create } from 'zustand';
import type { UserRole, PerformanceCategory, TimeSlot, Performance } from '../types';
import { performances as initialPerformances } from '../data/performances';
import { spots } from '../data/spots';
import { artists } from '../data/artists';

interface AppState {
  userRole: UserRole;
  selectedCategory: PerformanceCategory | 'all';
  selectedArea: string;
  selectedDate: string;
  selectedTimeSlot: TimeSlot;
  selectedPerformance: Performance | null;
  showSpotDetail: boolean;
  selectedSpotId: string | null;
  searchKeyword: string;
  performances: Performance[];
  setUserRole: (role: UserRole) => void;
  setSelectedCategory: (category: PerformanceCategory | 'all') => void;
  setSelectedArea: (area: string) => void;
  setSelectedDate: (date: string) => void;
  setSelectedTimeSlot: (slot: TimeSlot) => void;
  setSelectedPerformance: (perf: Performance | null) => void;
  setShowSpotDetail: (show: boolean) => void;
  setSelectedSpotId: (id: string | null) => void;
  setSearchKeyword: (keyword: string) => void;
  toggleFavorite: (perfId: string) => void;
  toggleReminder: (perfId: string) => void;
  approvePerformance: (perfId: string) => void;
  rejectPerformance: (perfId: string) => void;
  addPerformance: (perf: Omit<Performance, 'id' | 'likes' | 'isFavorited' | 'hasReminder'>) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  userRole: 'visitor',
  selectedCategory: 'all',
  selectedArea: 'all',
  selectedDate: new Date().toISOString().split('T')[0],
  selectedTimeSlot: 'all',
  selectedPerformance: null,
  showSpotDetail: false,
  selectedSpotId: null,
  searchKeyword: '',
  performances: initialPerformances,

  setUserRole: (role) => set({ userRole: role }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSelectedArea: (area) => set({ selectedArea: area }),
  setSelectedDate: (date) => set({ selectedDate: date }),
  setSelectedTimeSlot: (slot) => set({ selectedTimeSlot: slot }),
  setSelectedPerformance: (perf) => set({ selectedPerformance: perf }),
  setShowSpotDetail: (show) => set({ showSpotDetail: show }),
  setSelectedSpotId: (id) => set({ selectedSpotId: id }),
  setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),

  toggleFavorite: (perfId) => {
    set((state) => ({
      performances: state.performances.map((p) =>
        p.id === perfId ? { ...p, isFavorited: !p.isFavorited } : p
      ),
    }));
  },

  toggleReminder: (perfId) => {
    set((state) => ({
      performances: state.performances.map((p) =>
        p.id === perfId ? { ...p, hasReminder: !p.hasReminder } : p
      ),
    }));
  },

  approvePerformance: (perfId) => {
    set((state) => ({
      performances: state.performances.map((p) =>
        p.id === perfId ? { ...p, status: 'approved' } : p
      ),
    }));
  },

  rejectPerformance: (perfId) => {
    set((state) => ({
      performances: state.performances.map((p) =>
        p.id === perfId ? { ...p, status: 'rejected' } : p
      ),
    }));
  },

  addPerformance: (perf) => {
    const newPerf: Performance = {
      ...perf,
      id: `perf-${Date.now()}`,
      likes: 0,
      isFavorited: false,
      hasReminder: false,
    };
    set((state) => ({
      performances: [...state.performances, newPerf],
    }));
  },
}));

export const useSpots = () => spots;
export const useArtists = () => artists;

export const getArtistById = (id: string) => {
  return artists.find((a) => a.id === id);
};

export const getSpotById = (id: string) => {
  return spots.find((s) => s.id === id);
};

export const getFilteredPerformances = (state: AppState) => {
  let result = [...state.performances];

  if (state.selectedCategory !== 'all') {
    result = result.filter((p) => p.category === state.selectedCategory);
  }

  if (state.selectedArea !== 'all') {
    const filteredSpotIds = spots
      .filter((s) => s.area === state.selectedArea)
      .map((s) => s.id);
    result = result.filter((p) => filteredSpotIds.includes(p.spotId));
  }

  if (state.selectedDate) {
    result = result.filter((p) => p.date === state.selectedDate);
  }

  if (state.selectedTimeSlot !== 'all') {
    result = result.filter((p) => {
      const hour = parseInt(p.startTime.split(':')[0]);
      if (state.selectedTimeSlot === 'morning') return hour >= 6 && hour < 12;
      if (state.selectedTimeSlot === 'afternoon') return hour >= 12 && hour < 18;
      if (state.selectedTimeSlot === 'evening') return hour >= 18 && hour < 24;
      return true;
    });
  }

  if (state.searchKeyword.trim()) {
    const keyword = state.searchKeyword.toLowerCase();
    result = result.filter((p) => {
      const artist = getArtistById(p.artistId);
      const spot = getSpotById(p.spotId);
      return (
        p.type.toLowerCase().includes(keyword) ||
        p.description.toLowerCase().includes(keyword) ||
        artist?.name.toLowerCase().includes(keyword) ||
        artist?.type.toLowerCase().includes(keyword) ||
        spot?.name.toLowerCase().includes(keyword) ||
        spot?.area.toLowerCase().includes(keyword)
      );
    });
  }

  return result.sort((a, b) => a.startTime.localeCompare(b.startTime));
};
