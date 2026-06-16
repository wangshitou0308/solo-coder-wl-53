import { create } from 'zustand';
import type { UserRole, PerformanceCategory, TimeSlot, Performance, Review, Tip, DraftApplication, FlowerCoinRecord, OperationLog, ApprovalRecord, PerformanceSpot, Artist, PortfolioItem, SortOption, CitizenProfile } from '../types';
import { performances as initialPerformances } from '../data/performances';
import { spots as initialSpots } from '../data/spots';
import { artists as initialArtists } from '../data/artists';
import { reviews as initialReviews, tips as initialTips } from '../data/reviews';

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
  sortOption: SortOption['value'];
  performances: Performance[];
  reviews: Review[];
  tips: Tip[];
  drafts: DraftApplication[];
  spots: PerformanceSpot[];
  artists: Artist[];
  flowerCoinRecords: FlowerCoinRecord[];
  operationLogs: OperationLog[];
  approvalRecords: ApprovalRecord[];
  selectedPerformanceIds: string[];
  citizen: CitizenProfile;
  setUserRole: (role: UserRole) => void;
  setSelectedCategory: (category: PerformanceCategory | 'all') => void;
  setSelectedArea: (area: string) => void;
  setSelectedDate: (date: string) => void;
  setSelectedTimeSlot: (slot: TimeSlot) => void;
  setSelectedPerformance: (perf: Performance | null) => void;
  setShowSpotDetail: (show: boolean) => void;
  setSelectedSpotId: (id: string | null) => void;
  setSearchKeyword: (keyword: string) => void;
  setSortOption: (option: SortOption['value']) => void;
  toggleFavorite: (perfId: string) => void;
  toggleReminder: (perfId: string) => void;
  toggleSelectedPerformance: (perfId: string) => void;
  clearSelectedPerformances: () => void;
  approvePerformance: (perfId: string, approverId?: string, approverName?: string) => void;
  rejectPerformance: (perfId: string, reason?: string, approverId?: string, approverName?: string) => void;
  batchApprovePerformances: (perfIds: string[]) => void;
  batchRejectPerformances: (perfIds: string[], reason?: string) => void;
  addPerformance: (perf: Omit<Performance, 'id' | 'likes' | 'isFavorited' | 'hasReminder' | 'views' | 'tipsTotal' | 'heat'>) => void;
  addReview: (review: Omit<Review, 'id' | 'likes' | 'isLiked' | 'createdAt'>) => void;
  toggleReviewLike: (reviewId: string) => void;
  addTip: (tip: Omit<Tip, 'id' | 'createdAt'>) => void;
  saveDraft: (draft: Omit<DraftApplication, 'id' | 'updatedAt'>) => void;
  deleteDraft: (draftId: string) => void;
  updateArtist: (artistId: string, updates: Partial<Artist>) => void;
  addPortfolioItem: (item: Omit<PortfolioItem, 'id' | 'createdAt'>) => void;
  updatePortfolioItem: (itemId: string, updates: Partial<PortfolioItem>) => void;
  deletePortfolioItem: (itemId: string) => void;
  addSpot: (spot: Omit<PerformanceSpot, 'id' | 'createdAt'>) => void;
  updateSpot: (spotId: string, updates: Partial<PerformanceSpot>) => void;
  disableSpot: (spotId: string) => void;
  enableSpot: (spotId: string) => void;
  setSpotMaintenance: (spotId: string, maintenance: boolean) => void;
  setArtistBlacklist: (artistId: string, blacklisted: boolean) => void;
  setArtistRecommended: (artistId: string, recommended: boolean) => void;
  approveArtistCertification: (artistId: string) => void;
  rejectArtistCertification: (artistId: string, reason?: string) => void;
  checkScheduleConflict: (artistId: string, date: string, startTime: string, endTime: string, excludePerfId?: string) => Performance | null;
  getFreeSpots: (date: string, startTime: string, endTime: string, category?: PerformanceCategory) => PerformanceSpot[];
  addOperationLog: (log: Omit<OperationLog, 'id' | 'createdAt'>) => void;
  spendFlowerCoins: (amount: number, description: string, relatedId?: string) => boolean;
  rechargeFlowerCoins: (amount: number, description?: string) => void;
}

const generateId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

const nowStr = () => new Date().toLocaleString('zh-CN');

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
  sortOption: 'time',
  performances: initialPerformances,
  reviews: initialReviews,
  tips: initialTips,
  drafts: [],
  spots: initialSpots,
  artists: initialArtists.map(a => ({
    ...a,
    likes: Math.floor(Math.random() * 5000) + 1000,
    certificationStatus: 'approved' as const,
    isBlacklisted: false,
    isRecommended: Math.random() > 0.6,
    last30DaysPerformances: Math.floor(Math.random() * 20) + 5,
    reviewSummary: {
      avgRating: a.rating,
      totalReviews: a.reviewCount,
      ratingDistribution: [5, 12, 35, 89, 185].sort(() => Math.random() - 0.5),
      topTags: a.tags,
    },
    portfolio: [],
  })),
  flowerCoinRecords: [
    { id: 'fc-1', type: 'recharge', amount: 200, balanceAfter: 200, description: '首充赠送', createdAt: '2024-01-10 10:00' },
    { id: 'fc-2', type: 'tip', amount: -50, balanceAfter: 150, description: '打赏林小溪', relatedId: 'perf-1', createdAt: '2024-01-12 14:30' },
    { id: 'fc-3', type: 'reward', amount: 20, balanceAfter: 170, description: '每日签到奖励', createdAt: '2024-01-13 08:00' },
    { id: 'fc-4', type: 'tip', amount: -30, balanceAfter: 140, description: '打赏苏菲', relatedId: 'perf-2', createdAt: '2024-01-14 16:00' },
  ],
  operationLogs: [],
  approvalRecords: [],
  selectedPerformanceIds: [],
  citizen: {
    id: 'citizen-1',
    name: '市民小王',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop',
    flowerCoinBalance: 140,
    totalTips: 80,
    favoriteCount: 12,
    reviewCount: 8,
  },

  setUserRole: (role) => set({ userRole: role }),
  setSelectedCategory: (category) => set({ selectedCategory: category }),
  setSelectedArea: (area) => set({ selectedArea: area }),
  setSelectedDate: (date) => set({ selectedDate: date }),
  setSelectedTimeSlot: (slot) => set({ selectedTimeSlot: slot }),
  setSelectedPerformance: (perf) => set({ selectedPerformance: perf }),
  setShowSpotDetail: (show) => set({ showSpotDetail: show }),
  setSelectedSpotId: (id) => set({ selectedSpotId: id }),
  setSearchKeyword: (keyword) => set({ searchKeyword: keyword }),
  setSortOption: (option) => set({ sortOption: option }),

  toggleFavorite: (perfId) => {
    set((state) => ({
      performances: state.performances.map((p) =>
        p.id === perfId ? { ...p, isFavorited: !p.isFavorited } : p
      ),
      citizen: state.performances.find(p => p.id === perfId)?.isFavorited
        ? { ...state.citizen, favoriteCount: state.citizen.favoriteCount - 1 }
        : { ...state.citizen, favoriteCount: state.citizen.favoriteCount + 1 },
    }));
  },

  toggleReminder: (perfId) => {
    set((state) => ({
      performances: state.performances.map((p) =>
        p.id === perfId ? { ...p, hasReminder: !p.hasReminder } : p
      ),
    }));
  },

  toggleSelectedPerformance: (perfId) => {
    set((state) => ({
      selectedPerformanceIds: state.selectedPerformanceIds.includes(perfId)
        ? state.selectedPerformanceIds.filter(id => id !== perfId)
        : [...state.selectedPerformanceIds, perfId],
    }));
  },

  clearSelectedPerformances: () => set({ selectedPerformanceIds: [] }),

  approvePerformance: (perfId, approverId = 'admin-1', approverName = '管理员') => {
    const perf = get().performances.find(p => p.id === perfId);
    const approval: ApprovalRecord = {
      id: generateId('approval'),
      performanceId: perfId,
      approverId,
      approverName,
      action: 'approve',
      createdAt: nowStr(),
    };
    const log: OperationLog = {
      id: generateId('log'),
      operatorId: approverId,
      operatorName: approverName,
      action: '通过申请',
      targetType: 'performance',
      targetId: perfId,
      targetName: perf?.type,
      detail: `点位: ${getSpotById(perf?.spotId || '')?.name}`,
      createdAt: nowStr(),
    };
    set((state) => ({
      performances: state.performances.map((p) =>
        p.id === perfId ? { ...p, status: 'approved' } : p
      ),
      approvalRecords: [...state.approvalRecords, approval],
      operationLogs: [log, ...state.operationLogs],
    }));
  },

  rejectPerformance: (perfId, reason, approverId = 'admin-1', approverName = '管理员') => {
    const perf = get().performances.find(p => p.id === perfId);
    const approval: ApprovalRecord = {
      id: generateId('approval'),
      performanceId: perfId,
      approverId,
      approverName,
      action: 'reject',
      reason,
      createdAt: nowStr(),
    };
    const log: OperationLog = {
      id: generateId('log'),
      operatorId: approverId,
      operatorName: approverName,
      action: '驳回申请',
      targetType: 'performance',
      targetId: perfId,
      targetName: perf?.type,
      detail: reason ? `原因: ${reason}` : undefined,
      createdAt: nowStr(),
    };
    set((state) => ({
      performances: state.performances.map((p) =>
        p.id === perfId ? { ...p, status: 'rejected', rejectReason: reason } : p
      ),
      approvalRecords: [...state.approvalRecords, approval],
      operationLogs: [log, ...state.operationLogs],
    }));
  },

  batchApprovePerformances: (perfIds) => {
    perfIds.forEach(id => get().approvePerformance(id));
    set({ selectedPerformanceIds: [] });
  },

  batchRejectPerformances: (perfIds, reason) => {
    perfIds.forEach(id => get().rejectPerformance(id, reason));
    set({ selectedPerformanceIds: [] });
  },

  addPerformance: (perf) => {
    const newPerf: Performance = {
      ...perf,
      id: generateId('perf'),
      likes: 0,
      views: 0,
      tipsTotal: 0,
      isFavorited: false,
      hasReminder: false,
      heat: Math.floor(Math.random() * 100) + 10,
      createdAt: nowStr(),
    };
    set((state) => ({
      performances: [...state.performances, newPerf],
    }));
  },

  addReview: (review) => {
    const newReview: Review = {
      ...review,
      id: generateId('review'),
      likes: 0,
      isLiked: false,
      createdAt: nowStr(),
    };
    set((state) => ({
      reviews: [newReview, ...state.reviews],
      citizen: { ...state.citizen, reviewCount: state.citizen.reviewCount + 1 },
    }));
  },

  toggleReviewLike: (reviewId) => {
    set((state) => ({
      reviews: state.reviews.map((r) =>
        r.id === reviewId
          ? { ...r, likes: r.isLiked ? r.likes - 1 : r.likes + 1, isLiked: !r.isLiked }
          : r
      ),
    }));
  },

  addTip: (tip) => {
    const newTip: Tip = {
      ...tip,
      id: generateId('tip'),
      createdAt: nowStr(),
    };
    set((state) => ({
      tips: [newTip, ...state.tips],
      performances: state.performances.map(p =>
        p.id === tip.performanceId
          ? { ...p, tipsTotal: (p.tipsTotal || 0) + tip.amount }
          : p
      ),
      citizen: { ...state.citizen, totalTips: state.citizen.totalTips + tip.amount },
    }));
  },

  saveDraft: (draft) => {
    const existingIdx = get().drafts.findIndex(
      d => d.artistId === draft.artistId && d.id !== ''
    );
    if (existingIdx >= 0) {
      set((state) => ({
        drafts: state.drafts.map((d, i) =>
          i === existingIdx ? { ...d, data: { ...d.data, ...draft.data }, currentStep: draft.currentStep, updatedAt: nowStr() } : d
        ),
      }));
    } else {
      set((state) => ({
        drafts: [...state.drafts, { ...draft, id: generateId('draft'), updatedAt: nowStr() }],
      }));
    }
  },

  deleteDraft: (draftId) => {
    set((state) => ({
      drafts: state.drafts.filter(d => d.id !== draftId),
    }));
  },

  updateArtist: (artistId, updates) => {
    set((state) => ({
      artists: state.artists.map((a) =>
        a.id === artistId ? { ...a, ...updates } : a
      ),
    }));
  },

  addPortfolioItem: (item) => {
    const newItem: PortfolioItem = {
      ...item,
      id: generateId('portfolio'),
      createdAt: nowStr(),
    };
    set((state) => ({
      artists: state.artists.map((a) =>
        a.id === item.artistId
          ? { ...a, portfolio: [...(a.portfolio || []), newItem] }
          : a
      ),
    }));
  },

  updatePortfolioItem: (itemId, updates) => {
    set((state) => ({
      artists: state.artists.map((a) => ({
        ...a,
        portfolio: (a.portfolio || []).map((item) =>
          item.id === itemId ? { ...item, ...updates } : item
        ),
      })),
    }));
  },

  deletePortfolioItem: (itemId) => {
    set((state) => ({
      artists: state.artists.map((a) => ({
        ...a,
        portfolio: (a.portfolio || []).filter((item) => item.id !== itemId),
      })),
    }));
  },

  addSpot: (spot) => {
    const newSpot: PerformanceSpot = {
      ...spot,
      id: generateId('spot'),
      createdAt: nowStr(),
    };
    set((state) => ({
      spots: [...state.spots, newSpot],
      operationLogs: [{
        id: generateId('log'),
        operatorId: 'admin-1',
        operatorName: '管理员',
        action: '新增点位',
        targetType: 'spot',
        targetId: newSpot.id,
        targetName: newSpot.name,
        createdAt: nowStr(),
      }, ...state.operationLogs],
    }));
  },

  updateSpot: (spotId, updates) => {
    const spot = get().spots.find(s => s.id === spotId);
    set((state) => ({
      spots: state.spots.map((s) =>
        s.id === spotId ? { ...s, ...updates } : s
      ),
      operationLogs: [{
        id: generateId('log'),
        operatorId: 'admin-1',
        operatorName: '管理员',
        action: '编辑点位',
        targetType: 'spot',
        targetId: spotId,
        targetName: spot?.name,
        detail: Object.keys(updates).join('、'),
        createdAt: nowStr(),
      }, ...state.operationLogs],
    }));
  },

  disableSpot: (spotId) => {
    const spot = get().spots.find(s => s.id === spotId);
    set((state) => ({
      spots: state.spots.map((s) =>
        s.id === spotId ? { ...s, status: 'disabled' } : s
      ),
      operationLogs: [{
        id: generateId('log'),
        operatorId: 'admin-1',
        operatorName: '管理员',
        action: '停用点位',
        targetType: 'spot',
        targetId: spotId,
        targetName: spot?.name,
        createdAt: nowStr(),
      }, ...state.operationLogs],
    }));
  },

  enableSpot: (spotId) => {
    const spot = get().spots.find(s => s.id === spotId);
    set((state) => ({
      spots: state.spots.map((s) =>
        s.id === spotId ? { ...s, status: 'available' } : s
      ),
      operationLogs: [{
        id: generateId('log'),
        operatorId: 'admin-1',
        operatorName: '管理员',
        action: '启用点位',
        targetType: 'spot',
        targetId: spotId,
        targetName: spot?.name,
        createdAt: nowStr(),
      }, ...state.operationLogs],
    }));
  },

  setSpotMaintenance: (spotId, maintenance) => {
    set((state) => ({
      spots: state.spots.map((s) =>
        s.id === spotId ? { ...s, status: maintenance ? 'maintenance' : 'available' } : s
      ),
    }));
  },

  setArtistBlacklist: (artistId, blacklisted) => {
    const artist = get().artists.find(a => a.id === artistId);
    set((state) => ({
      artists: state.artists.map((a) =>
        a.id === artistId ? { ...a, isBlacklisted: blacklisted } : a
      ),
      operationLogs: [{
        id: generateId('log'),
        operatorId: 'admin-1',
        operatorName: '管理员',
        action: blacklisted ? '加入黑名单' : '移出黑名单',
        targetType: 'artist',
        targetId: artistId,
        targetName: artist?.name,
        createdAt: nowStr(),
      }, ...state.operationLogs],
    }));
  },

  setArtistRecommended: (artistId, recommended) => {
    set((state) => ({
      artists: state.artists.map((a) =>
        a.id === artistId ? { ...a, isRecommended: recommended } : a
      ),
    }));
  },

  approveArtistCertification: (artistId) => {
    set((state) => ({
      artists: state.artists.map((a) =>
        a.id === artistId ? { ...a, certificationStatus: 'approved' } : a
      ),
    }));
  },

  rejectArtistCertification: (artistId) => {
    set((state) => ({
      artists: state.artists.map((a) =>
        a.id === artistId ? { ...a, certificationStatus: 'rejected' } : a
      ),
    }));
  },

  checkScheduleConflict: (artistId, date, startTime, endTime, excludePerfId) => {
    const { performances } = get();
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const newStart = startH * 60 + startM;
    const newEnd = endH * 60 + endM;

    return performances.find((p) => {
      if (p.artistId !== artistId || p.date !== date) return false;
      if (excludePerfId && p.id === excludePerfId) return false;
      if (p.status === 'rejected' || p.status === 'completed') return false;

      const [pStartH, pStartM] = p.startTime.split(':').map(Number);
      const [pEndH, pEndM] = p.endTime.split(':').map(Number);
      const pStart = pStartH * 60 + pStartM;
      const pEnd = pEndH * 60 + pEndM;

      return newStart < pEnd && newEnd > pStart;
    });
  },

  getFreeSpots: (date, startTime, endTime, category) => {
    const { spots, performances } = get();
    const [startH, startM] = startTime.split(':').map(Number);
    const [endH, endM] = endTime.split(':').map(Number);
    const newStart = startH * 60 + startM;
    const newEnd = endH * 60 + endM;

    const occupiedSpotIds = performances
      .filter((p) => {
        if (p.date !== date) return false;
        if (p.status === 'rejected' || p.status === 'completed') return false;

        const [pStartH, pStartM] = p.startTime.split(':').map(Number);
        const [pEndH, pEndM] = p.endTime.split(':').map(Number);
        const pStart = pStartH * 60 + pStartM;
        const pEnd = pEndH * 60 + pEndM;

        return newStart < pEnd && newEnd > pStart;
      })
      .map((p) => p.spotId);

    return spots.filter((s) => {
      if (s.status === 'disabled' || s.status === 'maintenance') return false;
      if (category && s.category !== category) return false;
      return !occupiedSpotIds.includes(s.id);
    });
  },

  addOperationLog: (log) => {
    set((state) => ({
      operationLogs: [{ ...log, id: generateId('log'), createdAt: nowStr() }, ...state.operationLogs],
    }));
  },

  spendFlowerCoins: (amount, description, relatedId) => {
    const { citizen } = get();
    if (citizen.flowerCoinBalance < amount) return false;
    const newBalance = citizen.flowerCoinBalance - amount;
    set((state) => ({
      citizen: { ...state.citizen, flowerCoinBalance: newBalance },
      flowerCoinRecords: [
        {
          id: generateId('fc'),
          type: 'tip',
          amount: -amount,
          balanceAfter: newBalance,
          description,
          relatedId,
          createdAt: nowStr(),
        },
        ...state.flowerCoinRecords,
      ],
    }));
    return true;
  },

  rechargeFlowerCoins: (amount, description = '充值') => {
    set((state) => {
      const newBalance = state.citizen.flowerCoinBalance + amount;
      return {
        citizen: { ...state.citizen, flowerCoinBalance: newBalance },
        flowerCoinRecords: [
          {
            id: generateId('fc'),
            type: 'recharge',
            amount,
            balanceAfter: newBalance,
            description,
            createdAt: nowStr(),
          },
          ...state.flowerCoinRecords,
        ],
      };
    });
  },
}));

export const useSpots = () => useAppStore.getState().spots;
export const useArtists = () => useAppStore.getState().artists;

export const getArtistById = (id: string) => {
  return useAppStore.getState().artists.find((a) => a.id === id);
};

export const getSpotById = (id: string) => {
  return useAppStore.getState().spots.find((s) => s.id === id);
};

export const getReviewsByPerformanceId = (perfId: string) => {
  return useAppStore.getState().reviews.filter(r => r.performanceId === perfId);
};

export const getReviewsByArtistId = (artistId: string) => {
  return useAppStore.getState().reviews.filter(r => r.artistId === artistId);
};

export const getTipsByPerformanceId = (perfId: string) => {
  return useAppStore.getState().tips.filter(t => t.performanceId === perfId);
};

export const getTipsByArtistId = (artistId: string) => {
  return useAppStore.getState().tips.filter(t => t.artistId === artistId);
};

export const getFilteredPerformances = (state: ReturnType<typeof useAppStore.getState>) => {
  let result = [...state.performances];

  if (state.selectedCategory !== 'all') {
    result = result.filter((p) => p.category === state.selectedCategory);
  }

  if (state.selectedArea !== 'all') {
    const filteredSpotIds = state.spots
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

  switch (state.sortOption) {
    case 'heat':
      return result.sort((a, b) => (b.likes + (b.views || 0)) - (a.likes + (a.views || 0)));
    case 'rating':
      return result.sort((a, b) => {
        const aRating = getArtistById(a.artistId)?.rating || 0;
        const bRating = getArtistById(b.artistId)?.rating || 0;
        return bRating - aRating;
      });
    case 'distance':
      return result.sort((a, b) => (a.distance || 0) - (b.distance || 0));
    default:
      return result.sort((a, b) => a.startTime.localeCompare(b.startTime));
  }
};
