import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Heart, Bell, Gift, Coins, User, Calendar, MapPin, Clock,
  Star, ChevronDown, TrendingUp, TrendingDown, Plus, X,
  Filter, Music, Theater, Palette, Check
} from 'lucide-react';
import { useAppStore, getArtistById, getSpotById } from '../../store/useAppStore';
import { getCategoryBgColor, getCategoryText, formatNumber } from '../../utils/format';
import type { PerformanceCategory } from '../../types';

const categoryIcons = {
  music: Music,
  performance: Theater,
  painting: Palette,
};

const rechargeOptions = [
  { amount: 10, bonus: 0, label: '10花币' },
  { amount: 50, bonus: 5, label: '50花币' },
  { amount: 100, bonus: 15, label: '100花币' },
  { amount: 200, bonus: 40, label: '200花币' },
];

type ActiveTab = 'favorites' | 'reminders' | 'tips' | 'coins';

export default function CitizenCenter() {
  const navigate = useNavigate();
  const {
    citizen, userRole, performances, tips, flowerCoinRecords,
    toggleFavorite, toggleReminder, rechargeFlowerCoins
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<ActiveTab>('favorites');
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [selectedRecharge, setSelectedRecharge] = useState(rechargeOptions[1]);
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [showAreaFilter, setShowAreaFilter] = useState(false);
  const [showTypeFilter, setShowTypeFilter] = useState(false);
  const [selectedDate, setSelectedDate] = useState('all');
  const [selectedArea, setSelectedArea] = useState('all');
  const [selectedType, setSelectedType] = useState<PerformanceCategory | 'all'>('all');
  const [rechargeSuccess, setRechargeSuccess] = useState(false);

  const favoritePerformances = performances.filter(p => p.isFavorited);
  const reminderPerformances = performances.filter(p => p.hasReminder);
  const citizenTips = tips.filter(t => t.userName === citizen.name);

  const areas = useMemo(() => {
    const set = new Set<string>();
    performances.forEach(p => {
      const spot = getSpotById(p.spotId);
      if (spot) set.add(spot.area);
    });
    return Array.from(set);
  }, [performances]);

  const filteredFavorites = useMemo(() => {
    return favoritePerformances.filter(p => {
      if (selectedDate !== 'all' && p.date !== selectedDate) return false;
      if (selectedArea !== 'all') {
        const spot = getSpotById(p.spotId);
        if (spot?.area !== selectedArea) return false;
      }
      if (selectedType !== 'all' && p.category !== selectedType) return false;
      return true;
    });
  }, [favoritePerformances, selectedDate, selectedArea, selectedType]);

  const groupedReminders = useMemo(() => {
    const groups: Record<string, typeof reminderPerformances> = {};
    reminderPerformances.forEach(p => {
      if (!groups[p.date]) groups[p.date] = [];
      groups[p.date].push(p);
    });
    return Object.entries(groups).sort(([a], [b]) => a.localeCompare(b));
  }, [reminderPerformances]);

  const dateOptions = useMemo(() => {
    const set = new Set<string>();
    favoritePerformances.forEach(p => set.add(p.date));
    return Array.from(set).sort();
  }, [favoritePerformances]);

  if (userRole !== 'citizen') {
    return (
      <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <User size={36} className="text-gray-300" />
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">切换到市民视角</h2>
          <p className="text-gray-500 mb-6">请在右上角切换角色为市民以使用此功能</p>
        </div>
      </div>
    );
  }

  const menuItems = [
    { id: 'favorites', label: '收藏夹', icon: Heart, count: favoritePerformances.length },
    { id: 'reminders', label: '提醒中心', icon: Bell, count: reminderPerformances.length },
    { id: 'tips', label: '打赏记录', icon: Gift, count: citizenTips.length },
    { id: 'coins', label: '花币账户', icon: Coins },
  ];

  const handleRecharge = () => {
    rechargeFlowerCoins(selectedRecharge.amount + selectedRecharge.bonus, `充值${selectedRecharge.amount}花币`);
    setRechargeSuccess(true);
    setTimeout(() => {
      setRechargeSuccess(false);
      setShowRechargeModal(false);
    }, 1500);
  };

  const formatDateLabel = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    if (dateStr === today) return `今天 (${dateStr})`;
    if (dateStr === tomorrow) return `明天 (${dateStr})`;
    return dateStr;
  };

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex gap-6">
          <div className="w-56 flex-shrink-0">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
              <div className="text-center mb-6 pb-6 border-b border-gray-100">
                <img
                  src={citizen.avatar}
                  alt={citizen.name}
                  className="w-20 h-20 mx-auto rounded-2xl object-cover mb-3"
                />
                <h3 className="font-serif font-bold text-lg">{citizen.name}</h3>
                <p className="text-sm text-gray-500">市民用户</p>
                <div className="grid grid-cols-3 gap-2 mt-4 text-sm">
                  <div className="text-center">
                    <div className="font-semibold text-gray-900">{citizen.favoriteCount}</div>
                    <div className="text-xs text-gray-400">收藏</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-gray-900">{citizen.reviewCount}</div>
                    <div className="text-xs text-gray-400">评价</div>
                  </div>
                  <div className="text-center">
                    <div className="font-semibold text-primary-600">{citizen.flowerCoinBalance}</div>
                    <div className="text-xs text-gray-400">花币</div>
                  </div>
                </div>
              </div>

              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id as ActiveTab)}
                      className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        activeTab === item.id
                          ? 'bg-primary-50 text-primary-600'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon size={18} />
                        {item.label}
                      </div>
                      {item.count !== undefined && item.count > 0 && (
                        <span className="w-5 h-5 rounded-full bg-gray-200 text-gray-600 text-xs flex items-center justify-center">
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            <div
              className="bg-gradient-to-br from-primary-500 to-primary-600 rounded-2xl p-5 text-white cursor-pointer hover:shadow-lg hover:shadow-primary-500/30 transition-all"
              onClick={() => { setActiveTab('coins'); setShowRechargeModal(true); }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Coins size={20} />
                <span className="text-sm opacity-90">花币余额</span>
              </div>
              <div className="text-3xl font-bold mb-3">{citizen.flowerCoinBalance}</div>
              <div className="flex items-center gap-1 text-sm opacity-90">
                <Plus size={14} />
                立即充值
              </div>
            </div>
          </div>

          <div className="flex-1">
            {activeTab === 'favorites' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-serif font-bold text-xl">我的收藏</h2>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <button
                        onClick={() => { setShowDateFilter(!showDateFilter); setShowAreaFilter(false); setShowTypeFilter(false); }}
                        className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-sm font-medium border border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <Calendar size={16} className="text-gray-400" />
                        <span className={selectedDate !== 'all' ? 'text-primary-600' : 'text-gray-600'}>
                          {selectedDate === 'all' ? '全部日期' : selectedDate}
                        </span>
                        <ChevronDown size={14} className="text-gray-400" />
                      </button>
                      {showDateFilter && (
                        <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-10 animate-fade-in">
                          <button
                            onClick={() => { setSelectedDate('all'); setShowDateFilter(false); }}
                            className={`w-full px-4 py-2.5 text-sm text-left transition-colors ${
                              selectedDate === 'all' ? 'bg-primary-50 text-primary-600' : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            全部日期
                          </button>
                          {dateOptions.map(date => (
                            <button
                              key={date}
                              onClick={() => { setSelectedDate(date); setShowDateFilter(false); }}
                              className={`w-full px-4 py-2.5 text-sm text-left transition-colors ${
                                selectedDate === date ? 'bg-primary-50 text-primary-600' : 'text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              {formatDateLabel(date)}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="relative">
                      <button
                        onClick={() => { setShowAreaFilter(!showAreaFilter); setShowDateFilter(false); setShowTypeFilter(false); }}
                        className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-sm font-medium border border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <MapPin size={16} className="text-gray-400" />
                        <span className={selectedArea !== 'all' ? 'text-primary-600' : 'text-gray-600'}>
                          {selectedArea === 'all' ? '全部区域' : selectedArea}
                        </span>
                        <ChevronDown size={14} className="text-gray-400" />
                      </button>
                      {showAreaFilter && (
                        <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-10 animate-fade-in">
                          <button
                            onClick={() => { setSelectedArea('all'); setShowAreaFilter(false); }}
                            className={`w-full px-4 py-2.5 text-sm text-left transition-colors ${
                              selectedArea === 'all' ? 'bg-primary-50 text-primary-600' : 'text-gray-700 hover:bg-gray-50'
                            }`}
                          >
                            全部区域
                          </button>
                          {areas.map(area => (
                            <button
                              key={area}
                              onClick={() => { setSelectedArea(area); setShowAreaFilter(false); }}
                              className={`w-full px-4 py-2.5 text-sm text-left transition-colors ${
                                selectedArea === area ? 'bg-primary-50 text-primary-600' : 'text-gray-700 hover:bg-gray-50'
                              }`}
                            >
                              {area}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="relative">
                      <button
                        onClick={() => { setShowTypeFilter(!showTypeFilter); setShowDateFilter(false); setShowAreaFilter(false); }}
                        className="flex items-center gap-2 px-4 py-2 bg-white rounded-lg text-sm font-medium border border-gray-200 hover:bg-gray-50 transition-colors"
                      >
                        <Filter size={16} className="text-gray-400" />
                        <span className={selectedType !== 'all' ? 'text-primary-600' : 'text-gray-600'}>
                          {selectedType === 'all' ? '全部类型' : getCategoryText(selectedType)}
                        </span>
                        <ChevronDown size={14} className="text-gray-400" />
                      </button>
                      {showTypeFilter && (
                        <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-2 z-10 animate-fade-in">
                          {(['all', 'music', 'performance', 'painting'] as const).map(type => {
                            const Icon = type === 'all' ? Filter : categoryIcons[type];
                            return (
                              <button
                                key={type}
                                onClick={() => { setSelectedType(type); setShowTypeFilter(false); }}
                                className={`w-full flex items-center gap-2 px-4 py-2.5 text-sm text-left transition-colors ${
                                  selectedType === type ? 'bg-primary-50 text-primary-600' : 'text-gray-700 hover:bg-gray-50'
                                }`}
                              >
                                <Icon size={16} />
                                {type === 'all' ? '全部类型' : getCategoryText(type)}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {filteredFavorites.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4">
                    {filteredFavorites.map(perf => {
                      const artist = getArtistById(perf.artistId);
                      const spot = getSpotById(perf.spotId);
                      const CategoryIcon = categoryIcons[perf.category as PerformanceCategory];
                      return (
                        <div
                          key={perf.id}
                          className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 card-hover cursor-pointer"
                          onClick={() => navigate(`/performance/${perf.id}`)}
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div className="flex items-start gap-3">
                              <div className={`w-12 h-12 rounded-xl ${getCategoryBgColor(perf.category)} flex items-center justify-center flex-shrink-0`}>
                                <CategoryIcon size={22} className="text-white" />
                              </div>
                              <div>
                                <h4 className="font-serif font-bold text-lg mb-1">{perf.type}</h4>
                                <p className="text-sm text-gray-500">{artist?.name}</p>
                              </div>
                            </div>
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleFavorite(perf.id); }}
                              className="p-2 rounded-lg bg-red-50 text-red-500 hover:bg-red-100 transition-colors"
                            >
                              <Heart size={20} className="fill-current" />
                            </button>
                          </div>

                          <div className="space-y-2 text-sm">
                            <div className="flex items-center gap-2 text-gray-500">
                              <Calendar size={14} />
                              <span>{perf.date} {perf.startTime}-{perf.endTime}</span>
                            </div>
                            <div className="flex items-center gap-2 text-gray-500">
                              <MapPin size={14} />
                              <span className="truncate">{spot?.name}</span>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 mt-4 pt-4 border-t border-gray-100">
                            <div className="flex items-center gap-1">
                              <Star size={14} className="text-yellow-400 fill-yellow-400" />
                              <span className="text-sm text-gray-600">{artist?.rating}</span>
                            </div>
                            <span className={`tag tag-${perf.category} ml-auto`}>
                              {getCategoryText(perf.category)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                      <Heart size={32} className="text-gray-300" />
                    </div>
                    <p className="text-gray-500">暂无收藏的表演</p>
                    <button
                      onClick={() => navigate('/schedule')}
                      className="mt-4 text-primary-600 hover:underline text-sm"
                    >
                      去排期页看看 →
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'reminders' && (
              <div>
                <h2 className="font-serif font-bold text-xl mb-6">提醒中心</h2>
                {groupedReminders.length > 0 ? (
                  <div className="space-y-6">
                    {groupedReminders.map(([date, perfs]) => (
                      <div key={date} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                        <div className="px-5 py-4 bg-gray-50 border-b border-gray-100 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <Calendar size={18} className="text-primary-500" />
                            <span className="font-medium text-gray-900">{formatDateLabel(date)}</span>
                            <span className="text-sm text-gray-500">{perfs.length}场表演</span>
                          </div>
                        </div>
                        <div className="divide-y divide-gray-100">
                          {perfs.map(perf => {
                            const artist = getArtistById(perf.artistId);
                            const spot = getSpotById(perf.spotId);
                            const CategoryIcon = categoryIcons[perf.category as PerformanceCategory];
                            return (
                              <div
                                key={perf.id}
                                className="p-5 flex items-center gap-4 hover:bg-gray-50 cursor-pointer transition-colors"
                                onClick={() => navigate(`/performance/${perf.id}`)}
                              >
                                <div className={`w-12 h-12 rounded-xl ${getCategoryBgColor(perf.category)} flex items-center justify-center flex-shrink-0`}>
                                  <CategoryIcon size={22} className="text-white" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2 mb-1">
                                    <h4 className="font-medium text-gray-900">{perf.type}</h4>
                                    <span className={`tag tag-${perf.category}`}>
                                      {getCategoryText(perf.category)}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-4 text-sm text-gray-500">
                                    <span className="flex items-center gap-1">
                                      <Clock size={12} />
                                      {perf.startTime}-{perf.endTime}
                                    </span>
                                    <span>{artist?.name}</span>
                                    <span className="truncate max-w-32 flex items-center gap-1">
                                      <MapPin size={12} />
                                      {spot?.name}
                                    </span>
                                  </div>
                                </div>
                                <button
                                  onClick={(e) => { e.stopPropagation(); toggleReminder(perf.id); }}
                                  className="flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 transition-colors"
                                >
                                  <Bell size={16} className="fill-current text-primary-500" />
                                  取消提醒
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                      <Bell size={32} className="text-gray-300" />
                    </div>
                    <p className="text-gray-500">暂无提醒的表演</p>
                    <button
                      onClick={() => navigate('/schedule')}
                      className="mt-4 text-primary-600 hover:underline text-sm"
                    >
                      去设置提醒 →
                    </button>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'tips' && (
              <div>
                <h2 className="font-serif font-bold text-xl mb-6">打赏记录</h2>
                {citizenTips.length > 0 ? (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">时间</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">花束</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">金额</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">艺人</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">留言</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {citizenTips.map(tip => {
                          const artist = getArtistById(tip.artistId);
                          return (
                            <tr key={tip.id} className="hover:bg-gray-50">
                              <td className="px-6 py-4 text-sm text-gray-600">{tip.createdAt}</td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <span className="text-xl">{tip.flowerEmoji || '🎁'}</span>
                                  <span className="text-sm font-medium text-gray-900">{tip.flowerType}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="text-sm font-bold text-primary-600">-{tip.amount}</span>
                              </td>
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  {artist && (
                                    <img src={artist.avatar} alt="" className="w-7 h-7 rounded-full object-cover" />
                                  )}
                                  <span className="text-sm text-gray-900">{artist?.name || '-'}</span>
                                </div>
                              </td>
                              <td className="px-6 py-4 text-sm text-gray-500 max-w-xs truncate">
                                {tip.message || '-'}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                    <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                      <Gift size={32} className="text-gray-300" />
                    </div>
                    <p className="text-gray-500">暂无打赏记录</p>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'coins' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-serif font-bold text-xl">花币账户</h2>
                  <button
                    onClick={() => { setShowRechargeModal(true); setRechargeSuccess(false); }}
                    className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary-500/30 transition-all"
                  >
                    <Plus size={18} />
                    充值花币
                  </button>
                </div>

                <div className="bg-gradient-to-br from-primary-500 via-primary-500 to-primary-600 rounded-2xl p-6 text-white mb-6 shadow-lg shadow-primary-500/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm opacity-90 mb-1">账户余额</div>
                      <div className="flex items-baseline gap-2">
                        <span className="text-5xl font-bold">{citizen.flowerCoinBalance}</span>
                        <span className="text-lg opacity-90">花币</span>
                      </div>
                      <div className="mt-4 flex items-center gap-6 text-sm opacity-90">
                        <div>
                          <span className="opacity-75">累计打赏：</span>
                          <span className="font-medium">{citizen.totalTips} 花币</span>
                        </div>
                      </div>
                    </div>
                    <div className="w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                      <Coins size={40} />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-4 gap-4 mb-6">
                  {rechargeOptions.map(opt => (
                    <button
                      key={opt.amount}
                      onClick={() => { setSelectedRecharge(opt); setShowRechargeModal(true); setRechargeSuccess(false); }}
                      className="p-5 bg-white rounded-2xl border-2 border-gray-100 hover:border-primary-400 hover:shadow-md transition-all text-left"
                    >
                      <div className="text-2xl font-bold text-gray-900 mb-1">{opt.amount}</div>
                      <div className="text-xs text-gray-500">花币</div>
                      {opt.bonus > 0 && (
                        <div className="mt-2 inline-block px-2 py-0.5 bg-red-50 text-red-500 text-xs rounded-full">
                          赠{opt.bonus}
                        </div>
                      )}
                    </button>
                  ))}
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100">
                    <h3 className="font-serif font-bold text-lg">收支明细</h3>
                  </div>
                  {flowerCoinRecords.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                      {flowerCoinRecords.map(record => {
                        const isIncome = record.amount > 0;
                        const typeConfig = {
                          recharge: { label: '充值', color: 'text-green-600', bg: 'bg-green-50', icon: Plus },
                          tip: { label: '打赏', color: 'text-red-500', bg: 'bg-red-50', icon: Gift },
                          refund: { label: '退款', color: 'text-blue-600', bg: 'bg-blue-50', icon: TrendingUp },
                          reward: { label: '奖励', color: 'text-purple-600', bg: 'bg-purple-50', icon: Gift },
                        };
                        const config = typeConfig[record.type] || typeConfig.recharge;
                        const Icon = config.icon;
                        return (
                          <div key={record.id} className="px-6 py-4 flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-xl ${config.bg} flex items-center justify-center flex-shrink-0`}>
                              <Icon size={20} className={config.color} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="font-medium text-gray-900">{config.label}</span>
                              </div>
                              <p className="text-sm text-gray-500 truncate">{record.description}</p>
                            </div>
                            <div className="text-right">
                              <div className={`font-bold text-lg ${isIncome ? 'text-green-600' : 'text-red-500'}`}>
                                {isIncome ? '+' : ''}{record.amount}
                              </div>
                              <div className="text-xs text-gray-400 mt-0.5">
                                余额 {record.balanceAfter}
                              </div>
                            </div>
                            <div className="text-xs text-gray-400 w-32 text-right flex-shrink-0">
                              {record.createdAt}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="text-center py-12">
                      <p className="text-gray-400">暂无收支记录</p>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showRechargeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowRechargeModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-slide-up" onClick={(e) => e.stopPropagation()}>
            {rechargeSuccess ? (
              <div className="text-center py-8">
                <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                  <Check size={40} className="text-green-500" />
                </div>
                <h3 className="font-serif font-bold text-2xl mb-2">充值成功！</h3>
                <p className="text-gray-500">
                  {selectedRecharge.amount + selectedRecharge.bonus} 花币已到账
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-serif font-bold text-xl">充值花币</h3>
                  <button
                    onClick={() => setShowRechargeModal(false)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="flex items-center gap-3 p-4 bg-secondary-50 rounded-xl mb-6">
                  <Coins size={24} className="text-primary-500" />
                  <div className="flex-1">
                    <div className="text-sm text-gray-500">当前余额</div>
                    <div className="font-bold text-xl text-gray-900">{citizen.flowerCoinBalance} 花币</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  {rechargeOptions.map(opt => (
                    <button
                      key={opt.amount}
                      onClick={() => setSelectedRecharge(opt)}
                      className={`p-4 rounded-xl border-2 transition-all text-center ${
                        selectedRecharge.amount === opt.amount
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300 bg-white'
                      }`}
                    >
                      <div className="font-bold text-2xl text-gray-900 mb-1">{opt.amount}</div>
                      <div className="text-xs text-gray-500 mb-2">花币</div>
                      {opt.bonus > 0 && (
                        <div className="text-xs text-primary-600 font-medium">赠送{opt.bonus}花币</div>
                      )}
                    </button>
                  ))}
                </div>

                <div className="p-4 bg-gray-50 rounded-xl mb-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-500">支付金额</span>
                    <span className="font-bold text-2xl text-primary-600">
                      ¥{selectedRecharge.amount}.00
                    </span>
                  </div>
                  {selectedRecharge.bonus > 0 && (
                    <div className="flex items-center justify-between text-sm mt-2">
                      <span className="text-gray-500">赠送花币</span>
                      <span className="text-green-600 font-medium">+{selectedRecharge.bonus}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-sm mt-2 pt-2 border-t border-gray-200">
                    <span className="text-gray-500">到账花币</span>
                    <span className="font-bold text-gray-900">
                      {selectedRecharge.amount + selectedRecharge.bonus}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowRechargeModal(false)}
                    className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleRecharge}
                    className="flex-1 py-3 rounded-xl font-medium bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg hover:shadow-primary-500/30 transition-all"
                  >
                    确认支付
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
