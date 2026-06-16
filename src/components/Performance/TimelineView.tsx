import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppStore, getFilteredPerformances, getArtistById, getSpotById } from '../../store/useAppStore';
import { generateDateOptions, getCategoryText, getCategoryColor, getCategoryBgColor, formatDuration, calculateDuration, getPerformanceStatusText, formatNumber } from '../../utils/format';
import PerformanceCard from './PerformanceCard';
import {
  Clock, ChevronLeft, ChevronRight, SortAsc, Flame, Star, Navigation,
  Award, Calendar, MapPin, Music, Theater, Palette, AlertTriangle,
  Zap, Heart, Bell, Share2, ChevronDown, ChevronUp, User, Sparkles
} from 'lucide-react';
import type { SortOption, Performance, PerformanceCategory } from '../../types';

interface TimelineViewProps {
  title?: string;
}

const sortOptions: { value: SortOption['value']; label: string; icon: typeof Clock }[] = [
  { value: 'time', label: '时间', icon: Clock },
  { value: 'distance', label: '距离', icon: Navigation },
  { value: 'heat', label: '热度', icon: Flame },
  { value: 'rating', label: '评分', icon: Star },
];

const categoryFilters: { value: PerformanceCategory | 'all'; label: string; icon: typeof Music }[] = [
  { value: 'all', label: '全部', icon: Sparkles },
  { value: 'music', label: '音乐', icon: Music },
  { value: 'performance', label: '表演', icon: Theater },
  { value: 'painting', label: '绘画', icon: Palette },
];

const categoryIcons: Record<PerformanceCategory, typeof Music> = {
  music: Music,
  performance: Theater,
  painting: Palette,
};

export default function TimelineView({ title = '表演排期' }: TimelineViewProps) {
  const navigate = useNavigate();
  const state = useAppStore();
  const {
    sortOption, setSortOption,
    selectedDate, setSelectedDate,
    selectedCategory, setSelectedCategory,
    selectedTimeSlot, setSelectedTimeSlot,
    userRole, spots, getFreeSpots,
  } = useAppStore();

  const [expandedDates, setExpandedDates] = useState<Set<string>>(new Set());
  const [filterCategory, setFilterCategory] = useState<PerformanceCategory | 'all'>('all');

  const dateOptions = generateDateOptions(14);
  const todayStr = new Date().toISOString().split('T')[0];

  const timeSlots = [
    { value: 'all', label: '全部' },
    { value: 'morning', label: '上午 (6-12点)' },
    { value: 'afternoon', label: '下午 (12-18点)' },
    { value: 'evening', label: '晚上 (18-24点)' },
  ];

  const getPerformanceHeat = (p: Performance) => {
    const artist = getArtistById(p.artistId);
    return Math.round((p.likes || 0) * 0.5 + (artist?.followers || 0) * 0.01 + (artist?.rating || 0) * 20 + Math.random() * 50);
  };

  const sortPerformances = (items: Performance[]) => {
    const sorted = [...items];
    switch (sortOption) {
      case 'heat':
        return sorted.sort((a, b) => getPerformanceHeat(b) - getPerformanceHeat(a));
      case 'rating':
        return sorted.sort((a, b) => {
          const aRating = getArtistById(a.artistId)?.rating || 0;
          const bRating = getArtistById(b.artistId)?.rating || 0;
          return bRating - aRating;
        });
      case 'distance':
        return sorted.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      default:
        return sorted.sort((a, b) => a.startTime.localeCompare(b.startTime));
    }
  };

  const allPerformances = getFilteredPerformances({ ...state, selectedCategory: 'all' });

  const todayOngoingApproved = useMemo(() => {
    const items = allPerformances.filter(p =>
      p.date === todayStr && (p.status === 'ongoing' || p.status === 'approved')
    );
    return sortPerformances(items).slice(0, 5);
  }, [allPerformances, todayStr, sortOption]);

  const upcoming24h = useMemo(() => {
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const items = allPerformances.filter(p => {
      if (p.status !== 'approved') return false;
      if (p.date === todayStr) {
        const [h, m] = p.startTime.split(':').map(Number);
        return h * 60 + m > nowMin;
      }
      if (p.date === dateOptions[1]?.date) {
        const [h, m] = p.startTime.split(':').map(Number);
        return h * 60 + m + 24 * 60 <= nowMin + 24 * 60;
      }
      return false;
    });
    return sortPerformances(items);
  }, [allPerformances, todayStr, sortOption, dateOptions]);

  const next7Days = useMemo(() => {
    const groups: Record<string, Performance[]> = {};
    for (let i = 1; i <= 7; i++) {
      const date = dateOptions[i]?.date;
      if (!date) continue;
      const items = allPerformances.filter(p =>
        p.date === date &&
        p.status === 'approved' &&
        (filterCategory === 'all' || p.category === filterCategory)
      );
      if (items.length > 0) {
        groups[date] = sortPerformances(items);
      }
    }
    return groups;
  }, [allPerformances, sortOption, dateOptions, filterCategory]);

  const hasConflict = useMemo(() => {
    const todayApproved = allPerformances.filter(p => p.date === todayStr && p.status === 'approved');
    for (let i = 0; i < todayApproved.length; i++) {
      for (let j = i + 1; j < todayApproved.length; j++) {
        const a = todayApproved[i], b = todayApproved[j];
        if (a.category === b.category) {
          const [aSh, aSm] = a.startTime.split(':').map(Number);
          const [aEh, aEm] = a.endTime.split(':').map(Number);
          const [bSh, bSm] = b.startTime.split(':').map(Number);
          const [bEh, bEm] = b.endTime.split(':').map(Number);
          const aStart = aSh * 60 + aSm, aEnd = aEh * 60 + aEm;
          const bStart = bSh * 60 + bSm, bEnd = bEh * 60 + bEm;
          if (aStart < bEnd && aEnd > bStart) return { perfA: a, perfB: b };
        }
      }
    }
    return null;
  }, [allPerformances, todayStr]);

  const currentFreeSpots = useMemo(() => {
    const now = new Date();
    const curTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    const endH = Math.min(22, now.getHours() + 2);
    const endTime = `${endH.toString().padStart(2, '0')}:00`;
    return getFreeSpots(todayStr, curTime, endTime).slice(0, 4);
  }, [todayStr, spots]);

  const toggleDate = (date: string) => {
    setExpandedDates(prev => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  };

  const formatDateLabel = (dateStr: string) => {
    const opt = dateOptions.find(d => d.date === dateStr);
    if (opt) return `${opt.label} ${opt.weekday}`;
    const d = new Date(dateStr);
    return `${d.getMonth() + 1}月${d.getDate()}日`;
  };

  const getArtistRankBadge = (artistId: string) => {
    const artist = getArtistById(artistId);
    if (artist?.isRecommended) return { type: 'hot', text: '推荐', color: 'bg-gradient-to-r from-orange-500 to-red-500' };
    if ((artist?.rating || 0) >= 4.8) return { type: 'top', text: '精选', color: 'bg-gradient-to-r from-purple-500 to-pink-500' };
    return null;
  };

  return (
    <div className="bg-gray-50 min-h-screen">
      <div className="bg-white border-b border-gray-100 sticky top-16 z-30 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif font-bold text-xl text-gray-900">{title}</h2>
            <div className="flex items-center gap-1.5 bg-gray-50 p-1 rounded-xl">
              {sortOptions.map(opt => {
                const Icon = opt.icon;
                const isActive = sortOption === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setSortOption(opt.value)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                      isActive
                        ? 'bg-white text-primary-600 shadow-sm'
                        : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon size={13} />
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative mb-4">
            <button
              onClick={() => {
                const el = document.getElementById('date-scroll');
                el?.scrollBy({ left: -200, behavior: 'smooth' });
              }}
              className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-7 h-7 bg-white shadow-md rounded-full flex items-center justify-center hover:bg-gray-50 border border-gray-100"
            >
              <ChevronLeft size={16} />
            </button>
            <div
              id="date-scroll"
              className="flex gap-2 overflow-x-auto py-2 px-9 scrollbar-hide"
              style={{ scrollbarWidth: 'none' }}
            >
              {dateOptions.map((option) => {
                const isActive = selectedDate === option.date;
                const count = allPerformances.filter(p => p.date === option.date && p.status === 'approved').length;
                return (
                  <button
                    key={option.date}
                    onClick={() => setSelectedDate(option.date)}
                    className={`flex-shrink-0 flex flex-col items-center px-4 py-2 rounded-xl transition-all min-w-[68px] ${
                      isActive
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <span className={`text-[10px] ${isActive ? 'text-white/80' : 'opacity-70'}`}>{option.weekday}</span>
                    <span className="font-bold text-sm">{option.label}</span>
                    {count > 0 && (
                      <span className={`text-[10px] mt-0.5 ${isActive ? 'bg-white/20' : 'bg-primary-100 text-primary-600'} px-1.5 rounded-full`}>
                        {count}场
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <button
              onClick={() => {
                const el = document.getElementById('date-scroll');
                el?.scrollBy({ left: 200, behavior: 'smooth' });
              }}
              className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-7 h-7 bg-white shadow-md rounded-full flex items-center justify-center hover:bg-gray-50 border border-gray-100"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {timeSlots.map((slot) => (
              <button
                key={slot.value}
                onClick={() => setSelectedTimeSlot(slot.value as typeof selectedTimeSlot)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  selectedTimeSlot === slot.value
                    ? 'bg-secondary-500 text-white shadow-sm'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {slot.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 space-y-8">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="flex items-center gap-2 font-bold text-gray-900">
              <Award size={18} className="text-orange-500" />
              今日推荐
              <span className="text-xs font-normal text-gray-400 ml-1">精选优质演出</span>
            </h3>
            <button className="text-xs text-primary-600 font-medium hover:text-primary-700">
              查看全部 →
            </button>
          </div>
          {todayOngoingApproved.length > 0 ? (
            <div className="relative">
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide -mx-4 px-4" style={{ scrollbarWidth: 'none' }}>
                {todayOngoingApproved.map((perf, idx) => {
                  const artist = getArtistById(perf.artistId);
                  const spot = getSpotById(perf.spotId);
                  const badge = getArtistRankBadge(perf.artistId);
                  const heat = getPerformanceHeat(perf);
                  const CatIcon = categoryIcons[perf.category];
                  return (
                    <div
                      key={perf.id}
                      className="flex-shrink-0 w-72 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-lg transition-all hover:-translate-y-0.5 relative group"
                      style={{ animationDelay: `${idx * 0.05}s` }}
                    >
                      {badge && (
                        <div className={`absolute top-3 left-3 z-10 ${badge.color} text-white text-[10px] font-bold px-2 py-1 rounded-lg shadow-md flex items-center gap-1`}>
                          <Sparkles size={10} />
                          {badge.text}
                        </div>
                      )}
                      <div className={`h-32 ${getCategoryBgColor(perf.category)} relative overflow-hidden`}>
                        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent" />
                        <div className="absolute inset-0 flex items-center justify-center opacity-20">
                          <CatIcon size={80} className="text-white" />
                        </div>
                        <div className="absolute top-3 right-3 flex items-center gap-1 bg-black/30 backdrop-blur-sm text-white text-[10px] px-2 py-1 rounded-full">
                          <Flame size={11} className="text-orange-300" />
                          <span className="font-semibold">{formatNumber(heat)} 热度</span>
                        </div>
                        <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                          <div className="flex items-center gap-2">
                            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${
                              perf.status === 'ongoing' ? 'bg-green-500' : 'bg-blue-500/80'
                            }`}>
                              {perf.status === 'ongoing' ? '● 正在直播' : '即将开始'}
                            </span>
                          </div>
                          <span className="text-xs font-mono">{perf.startTime}</span>
                        </div>
                      </div>
                      <div className="p-4">
                        <div className="flex items-center gap-3 mb-3">
                          <img
                            src={artist?.avatar}
                            alt={artist?.name}
                            className="w-10 h-10 rounded-full object-cover border-2 border-white shadow"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-semibold text-gray-900 text-sm truncate">{artist?.name}</span>
                              <Star size={10} className="text-yellow-400 fill-yellow-400 flex-shrink-0" />
                              <span className="text-xs text-gray-500 flex-shrink-0">{artist?.rating}</span>
                            </div>
                            <span className="text-xs text-gray-500 truncate block">{perf.type}</span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-600 line-clamp-2 mb-3 leading-relaxed">{perf.description}</p>
                        <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <MapPin size={11} className="text-gray-400" />
                            <span className="truncate max-w-[100px]">{spot?.name}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <span className="flex items-center gap-0.5 text-xs text-gray-500">
                              <Heart size={11} className="text-red-400" />
                              {formatNumber(perf.likes)}
                            </span>
                            {perf.hasReminder && <Bell size={11} className="text-primary-400 fill-primary-200" />}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-gray-200">
              <Sparkles size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">今日暂无推荐演出</p>
            </div>
          )}
        </section>

        {hasConflict && (() => {
          const aArtist = getArtistById(hasConflict.perfA.artistId);
          const bArtist = getArtistById(hasConflict.perfB.artistId);
          const aSpot = getSpotById(hasConflict.perfA.spotId);
          const bSpot = getSpotById(hasConflict.perfB.spotId);
          return (
            <div className="bg-gradient-to-r from-amber-50 to-orange-50 rounded-2xl p-5 border border-amber-200">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-100 flex items-center justify-center flex-shrink-0">
                  <AlertTriangle size={20} className="text-amber-600" />
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-amber-900 text-sm mb-2 flex items-center gap-1.5">
                    <Zap size={14} />
                    时段推荐 · 同时段相似表演
                  </h4>
                  <p className="text-xs text-amber-700 mb-3">
                    {hasConflict.perfA.startTime}-{hasConflict.perfA.endTime} 有 {getCategoryText(hasConflict.perfA.category)} 相似演出，您可以就近选择
                  </p>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-white/80 rounded-xl p-3 border border-amber-100">
                      <div className="flex items-center gap-2 mb-1">
                        <img src={aArtist?.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                        <span className="text-xs font-medium text-gray-900 truncate">{aArtist?.name}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 flex items-center gap-1">
                        <MapPin size={9} />{aSpot?.name}
                      </p>
                    </div>
                    <div className="bg-white/80 rounded-xl p-3 border border-amber-100">
                      <div className="flex items-center gap-2 mb-1">
                        <img src={bArtist?.avatar} alt="" className="w-6 h-6 rounded-full object-cover" />
                        <span className="text-xs font-medium text-gray-900 truncate">{bArtist?.name}</span>
                      </div>
                      <p className="text-[11px] text-gray-500 flex items-center gap-1">
                        <MapPin size={9} />{bSpot?.name}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })()}

        <section>
          <h3 className="flex items-center gap-2 font-bold text-gray-900 mb-4">
            <Clock size={18} className="text-blue-500" />
            即将开始
            <span className="text-xs font-normal text-gray-400 ml-1">24小时内</span>
            {upcoming24h.length > 0 && (
              <span className="text-xs bg-blue-100 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                {upcoming24h.length}场
              </span>
            )}
          </h3>
          {upcoming24h.length > 0 ? (
            <div className="relative">
              <div className="absolute left-7 top-2 bottom-2 w-0.5 bg-gradient-to-b from-blue-200 via-blue-100 to-transparent" />
              <div className="space-y-5">
                {upcoming24h.map((perf, idx) => {
                  const artist = getArtistById(perf.artistId);
                  const spot = getSpotById(perf.spotId);
                  const CatIcon = categoryIcons[perf.category];
                  const isToday = perf.date === todayStr;
                  return (
                    <div key={perf.id} className="relative pl-16 animate-fade-in" style={{ animationDelay: `${idx * 0.05}s` }}>
                      <div className="absolute left-5 top-6 z-10">
                        <div className={`w-5 h-5 rounded-full ${getCategoryBgColor(perf.category)} border-4 border-white shadow-lg flex items-center justify-center`}>
                          <div className="w-1.5 h-1.5 rounded-full bg-white" />
                        </div>
                      </div>
                      <div className="absolute left-0 top-4 bg-white rounded-xl px-2 py-1.5 shadow-sm border border-gray-100 text-center min-w-[52px]">
                        <div className="text-[10px] text-gray-400">{isToday ? '今天' : '明天'}</div>
                        <div className="text-xs font-bold text-gray-900 font-mono">{perf.startTime}</div>
                      </div>
                      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 hover:shadow-md transition-all">
                        <div className="flex items-start gap-4">
                          <div className={`w-12 h-12 rounded-xl ${getCategoryBgColor(perf.category)} flex items-center justify-center flex-shrink-0`}>
                            <CatIcon size={22} className="text-white" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-gray-900 truncate">{perf.type}</span>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                  perf.status === 'ongoing'
                                    ? 'bg-green-100 text-green-700'
                                    : 'bg-blue-50 text-blue-600'
                                }`}>
                                  {getPerformanceStatusText(perf.status)}
                                </span>
                              </div>
                              <div className="flex items-center gap-1 flex-shrink-0">
                                <Clock size={12} className="text-gray-400" />
                                <span className="text-xs text-gray-500">
                                  {formatDuration(calculateDuration(perf.startTime, perf.endTime))}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2 mb-2">
                              <img src={artist?.avatar} alt="" className="w-5 h-5 rounded-full object-cover" />
                              <span className="text-xs text-gray-600">{artist?.name}</span>
                              <Star size={10} className="text-yellow-400 fill-yellow-400" />
                              <span className="text-xs text-gray-500">{artist?.rating}</span>
                              <span className="text-gray-300 text-xs">|</span>
                              <MapPin size={11} className="text-gray-400" />
                              <span className="text-xs text-gray-500 truncate">{spot?.name}</span>
                            </div>
                            <p className="text-xs text-gray-500 line-clamp-1">{perf.description}</p>
                          </div>
                          <div className="flex flex-col gap-1.5 flex-shrink-0">
                            <button className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-red-50 text-gray-400 hover:text-red-500 flex items-center justify-center transition-colors">
                              <Heart size={14} />
                            </button>
                            <button className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-primary-50 text-gray-400 hover:text-primary-500 flex items-center justify-center transition-colors">
                              <Bell size={14} />
                            </button>
                            <button className="w-8 h-8 rounded-lg bg-gray-50 hover:bg-gray-100 text-gray-400 hover:text-gray-600 flex items-center justify-center transition-colors">
                              <Share2 size={14} />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-gray-200">
              <Clock size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">24小时内暂无即将开始的演出</p>
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
            <h3 className="flex items-center gap-2 font-bold text-gray-900">
              <Calendar size={18} className="text-purple-500" />
              未来7天预告
            </h3>
            <div className="flex items-center gap-1 bg-gray-100 p-1 rounded-xl">
              {categoryFilters.map(cf => {
                const Icon = cf.icon;
                const isActive = filterCategory === cf.value;
                return (
                  <button
                    key={cf.value}
                    onClick={() => setFilterCategory(cf.value)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                      isActive ? 'bg-white text-purple-600 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                    }`}
                  >
                    <Icon size={12} />
                    {cf.label}
                  </button>
                );
              })}
            </div>
          </div>
          {Object.keys(next7Days).length > 0 ? (
            <div className="space-y-3">
              {Object.entries(next7Days).map(([date, perfs]) => {
                const isExpanded = expandedDates.has(date) || expandedDates.size === 0;
                return (
                  <div key={date} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <button
                      onClick={() => toggleDate(date)}
                      className="w-full flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-purple-100 to-pink-100 flex items-center justify-center flex-shrink-0">
                          <Calendar size={18} className="text-purple-600" />
                        </div>
                        <div className="text-left">
                          <div className="font-bold text-gray-900">{formatDateLabel(date)}</div>
                          <div className="text-xs text-gray-500 flex items-center gap-1">
                            <Music size={10} className={getCategoryColor('music')} />
                            {perfs.filter(p => p.category === 'music').length}
                            <Theater size={10} className={getCategoryColor('performance')} />
                            {perfs.filter(p => p.category === 'performance').length}
                            <Palette size={10} className={getCategoryColor('painting')} />
                            {perfs.filter(p => p.category === 'painting').length}
                            <span className="ml-1">共 {perfs.length} 场</span>
                          </div>
                        </div>
                      </div>
                      {isExpanded ? (
                        <ChevronUp size={20} className="text-gray-400" />
                      ) : (
                        <ChevronDown size={20} className="text-gray-400" />
                      )}
                    </button>
                    {isExpanded && (
                      <div className="border-t border-gray-50 px-5 py-4 space-y-3 bg-gray-50/30">
                        {perfs.map((perf, idx) => {
                          const artist = getArtistById(perf.artistId);
                          const spot = getSpotById(perf.spotId);
                          return (
                            <div key={perf.id} className="flex items-center gap-4 bg-white rounded-xl p-3 border border-gray-100 hover:shadow-sm transition-all" style={{ animationDelay: `${idx * 0.03}s` }}>
                              <div className="text-center min-w-[56px]">
                                <div className={`text-lg font-bold font-mono ${getCategoryColor(perf.category)}`}>{perf.startTime}</div>
                                <div className="text-[10px] text-gray-400">{formatDuration(calculateDuration(perf.startTime, perf.endTime))}</div>
                              </div>
                              <div className={`w-9 h-9 rounded-lg ${getCategoryBgColor(perf.category)} flex items-center justify-center flex-shrink-0`}>
                                {(() => { const I = categoryIcons[perf.category]; return <I size={16} className="text-white" />; })()}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-semibold text-sm text-gray-900 truncate">{perf.type}</div>
                                <div className="flex items-center gap-1.5 mt-0.5 text-xs text-gray-500">
                                  <User size={10} />
                                  <span className="truncate">{artist?.name}</span>
                                  <span className="text-gray-300">·</span>
                                  <MapPin size={10} />
                                  <span className="truncate">{spot?.name}</span>
                                </div>
                              </div>
                              <div className="flex items-center gap-1 flex-shrink-0">
                                <Star size={11} className="text-yellow-400 fill-yellow-400" />
                                <span className="text-xs font-medium text-gray-700">{artist?.rating}</span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-gray-200">
              <Calendar size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">未来7天暂无安排</p>
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h3 className="flex items-center gap-2 font-bold text-gray-900">
              <MapPin size={18} className="text-green-500" />
              空闲点位推荐
              <span className="text-xs font-normal text-gray-400 ml-1">当前时段可申请</span>
            </h3>
            {userRole === 'artist' && (
              <button className="text-xs text-green-600 font-medium hover:text-green-700">
                查看全部空闲点位 →
              </button>
            )}
          </div>
          {currentFreeSpots.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {currentFreeSpots.map(spot => {
                const CatIcon = categoryIcons[spot.category];
                return (
                  <div
                    key={spot.id}
                    onClick={() => userRole === 'artist' && navigate('/artist')}
                    className={`bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-100 ${
                      userRole === 'artist' ? 'cursor-pointer hover:shadow-md hover:-translate-y-0.5 transition-all' : ''
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className={`w-10 h-10 rounded-xl ${getCategoryBgColor(spot.category)} flex items-center justify-center shadow-sm`}>
                        <CatIcon size={18} className="text-white" />
                      </div>
                      <span className="text-[10px] bg-green-500 text-white px-2 py-0.5 rounded-full font-medium">
                        空闲中
                      </span>
                    </div>
                    <h4 className="font-bold text-sm text-gray-900 truncate mb-1">{spot.name}</h4>
                    <p className="text-[11px] text-gray-500 truncate mb-2">{spot.area} · {spot.address}</p>
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-gray-500">容量 {spot.capacity}人</span>
                      <span className={`${getCategoryColor(spot.category)} font-medium`}>
                        {getCategoryText(spot.category)}
                      </span>
                    </div>
                    {userRole === 'artist' && (
                      <button className="mt-3 w-full py-2 rounded-lg bg-gradient-to-r from-green-500 to-emerald-500 text-white text-xs font-semibold hover:shadow-md transition-all flex items-center justify-center gap-1">
                        <Sparkles size={11} />
                        立即申请
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-gray-200">
              <MapPin size={32} className="mx-auto text-gray-300 mb-2" />
              <p className="text-sm text-gray-500">当前时段暂无空闲点位</p>
            </div>
          )}
        </section>

        {allPerformances.length === 0 && todayOngoingApproved.length === 0 && upcoming24h.length === 0 && Object.keys(next7Days).length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Calendar size={32} className="text-gray-300" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 mb-2">暂无表演</h3>
            <p className="text-sm text-gray-400">选择其他日期或时段看看吧</p>
          </div>
        )}
      </div>
    </div>
  );
}
