import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Music, Theater, Palette, MapPin, Clock, Star, Heart, Bell, Gift, X, Check, Filter, Wrench, Calendar, Sparkles, Coffee, Utensils, Power, Wifi, Umbrella } from 'lucide-react';
import { useAppStore, getArtistById, getSpotById } from '../../store/useAppStore';
import { getCategoryText, getCategoryColor, getCategoryBgColor, getRemainingMinutes, formatDuration, calculateDuration, getPerformanceStatusText } from '../../utils/format';
import type { PerformanceSpot, PerformanceCategory, SpotStatus } from '../../types';

type MarkerStatus = 'ongoing' | 'upcoming' | 'idle' | 'maintenance';

interface MapViewProps {
  spots: PerformanceSpot[];
}

const categoryIcons: Record<PerformanceCategory, typeof Music> = {
  music: Music,
  performance: Theater,
  painting: Palette,
};

const facilityIcons: Record<string, typeof Coffee> = {
  '音响': Power,
  '灯光': Sparkles,
  '电源': Power,
  'WiFi': Wifi,
  '座椅': Coffee,
  '遮阳': Umbrella,
  '桌椅': Utensils,
};

const statusConfig: Record<MarkerStatus, { label: string; color: string; bgColor: string; borderColor: string; pulse?: boolean; breath?: boolean; hatch?: boolean }> = {
  ongoing: { label: '进行中', color: 'text-green-600', bgColor: 'bg-green-500', borderColor: 'border-green-400', pulse: true },
  upcoming: { label: '即将开始', color: 'text-blue-600', bgColor: 'bg-blue-500', borderColor: 'border-blue-400', breath: true },
  idle: { label: '空闲', color: 'text-gray-500', bgColor: 'bg-gray-400', borderColor: 'border-gray-300' },
  maintenance: { label: '维护中', color: 'text-red-600', bgColor: 'bg-red-500', borderColor: 'border-red-400', hatch: true },
};

const flowerOptions = [
  { name: '玫瑰', price: 10, emoji: '🌹' },
  { name: '向日葵', price: 5, emoji: '🌻' },
  { name: '郁金香', price: 8, emoji: '🌷' },
  { name: '百合花', price: 12, emoji: '💐' },
  { name: '樱花', price: 15, emoji: '🌸' },
  { name: '花束', price: 50, emoji: '🎊' },
];

export default function MapView({ spots }: MapViewProps) {
  const navigate = useNavigate();
  const {
    selectedSpotId,
    setSelectedSpotId,
    performances,
    toggleFavorite,
    toggleReminder,
    userRole,
  } = useAppStore();

  const [activeFilters, setActiveFilters] = useState<MarkerStatus[]>(['ongoing', 'upcoming', 'idle', 'maintenance']);
  const [showTipModal, setShowTipModal] = useState(false);
  const [selectedFlower, setSelectedFlower] = useState<typeof flowerOptions[0] | null>(null);
  const [tipMessage, setTipMessage] = useState('');
  const [tipSuccess, setTipSuccess] = useState(false);

  const toggleFilter = (status: MarkerStatus) => {
    setActiveFilters(prev =>
      prev.includes(status)
        ? prev.filter(s => s !== status)
        : [...prev, status]
    );
  };

  const getMarkerStatus = (spot: PerformanceSpot): MarkerStatus => {
    if (spot.status === 'maintenance' || spot.status === 'disabled') return 'maintenance';
    const hasOngoing = performances.some(p => p.spotId === spot.id && p.status === 'ongoing');
    if (hasOngoing) return 'ongoing';
    const hasUpcoming = performances.some(p => p.spotId === spot.id && p.status === 'approved');
    if (hasUpcoming) return 'upcoming';
    return 'idle';
  };

  const getFreeTimeSlots = (spotId: string): { time: string; label: string }[] => {
    const spotPerfs = performances.filter(
      p => p.spotId === spotId && (p.status === 'ongoing' || p.status === 'approved') && p.date === new Date().toISOString().split('T')[0]
    ).sort((a, b) => a.startTime.localeCompare(b.startTime));

    const slots: { time: string; label: string }[] = [];
    let lastEnd = '06:00';

    const timeToMin = (t: string) => {
      const [h, m] = t.split(':').map(Number);
      return h * 60 + m;
    };
    const minToTime = (min: number) => {
      const h = Math.floor(min / 60);
      const m = min % 60;
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
    };

    for (const perf of spotPerfs) {
      if (timeToMin(perf.startTime) - timeToMin(lastEnd) >= 60) {
        slots.push({ time: `${lastEnd} - ${perf.startTime}`, label: `${minToTime(timeToMin(perf.startTime) - timeToMin(lastEnd)).replace(':00', '')}空闲` });
      }
      lastEnd = perf.endTime;
    }
    if (timeToMin('22:00') - timeToMin(lastEnd) >= 60) {
      slots.push({ time: `${lastEnd} - 22:00`, label: `${minToTime(timeToMin('22:00') - timeToMin(lastEnd)).replace(':00', '')}空闲` });
    }
    return slots.slice(0, 3);
  };

  const filteredSpots = useMemo(() => {
    return spots.filter(spot => activeFilters.includes(getMarkerStatus(spot)));
  }, [spots, activeFilters, performances]);

  const selectedSpot = selectedSpotId ? getSpotById(selectedSpotId) : null;
  const selectedMarkerStatus = selectedSpot ? getMarkerStatus(selectedSpot) : null;
  const spotPerformances = selectedSpotId
    ? performances.filter((p) => p.spotId === selectedSpotId && (p.status === 'ongoing' || p.status === 'approved'))
    : [];
  const currentPerformance = spotPerformances.find((p) => p.status === 'ongoing') || spotPerformances[0];
  const artist = currentPerformance ? getArtistById(currentPerformance.artistId) : null;
  const freeSlots = selectedSpotId ? getFreeTimeSlots(selectedSpotId) : [];

  const handleSpotClick = (spotId: string) => {
    setSelectedSpotId(spotId === selectedSpotId ? null : spotId);
  };

  const defaultFacilities = ['音响', '灯光', '电源', 'WiFi', '座椅', '遮阳'];

  return (
    <div className="relative w-full h-full">
      <div className="absolute top-4 left-4 z-30 bg-white/95 backdrop-blur-sm rounded-xl shadow-lg p-3 border border-gray-100">
        <div className="flex items-center gap-2 mb-2">
          <Filter size={14} className="text-gray-500" />
          <span className="text-xs font-medium text-gray-700">状态筛选</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(statusConfig) as MarkerStatus[]).map(status => {
            const cfg = statusConfig[status];
            const isActive = activeFilters.includes(status);
            return (
              <button
                key={status}
                onClick={() => toggleFilter(status)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                  isActive
                    ? `${cfg.bgColor} text-white border-transparent shadow-sm`
                    : 'bg-gray-50 text-gray-500 border-gray-200 hover:bg-gray-100'
                }`}
              >
                <span className={`relative w-2.5 h-2.5 rounded-full ${isActive ? 'bg-white/90' : cfg.bgColor} ${cfg.pulse && isActive ? 'animate-ping opacity-75' : ''}`}>
                  {cfg.pulse && isActive && <span className="absolute inset-0 rounded-full bg-white/90" />}
                </span>
                {cfg.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-green-50 to-amber-50 rounded-2xl overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(100,150,200,0.15)" strokeWidth="0.3" />
            </pattern>
            <pattern id="hatch" patternUnits="userSpaceOnUse" width="8" height="8" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="8" stroke="#EF4444" strokeWidth="3" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#grid)" />

          <path d="M0,30 Q25,20 50,35 T100,30" fill="none" stroke="#60A5FA" strokeWidth="2" opacity="0.4" />
          <path d="M0,60 Q30,50 60,65 T100,55" fill="none" stroke="#60A5FA" strokeWidth="1.5" opacity="0.3" />

          <rect x="10" y="20" width="15" height="10" fill="#E5E7EB" rx="1" opacity="0.6" />
          <rect x="60" y="15" width="20" height="15" fill="#D1D5DB" rx="1" opacity="0.5" />
          <rect x="30" y="60" width="18" height="12" fill="#E5E7EB" rx="1" opacity="0.6" />
          <rect x="70" y="55" width="15" height="20" fill="#D1D5DB" rx="1" opacity="0.5" />

          <text x="48" y="50" className="fill-gray-400" style={{ fontSize: '3px' }}>黄浦区</text>
          <text x="22" y="42" className="fill-gray-400" style={{ fontSize: '3px' }}>静安区</text>
          <text x="12" y="65" className="fill-gray-400" style={{ fontSize: '3px' }}>长宁区</text>
          <text x="72" y="40" className="fill-gray-400" style={{ fontSize: '3px' }}>浦东新区</text>
          <text x="28" y="18" className="fill-gray-400" style={{ fontSize: '3px' }}>杨浦区</text>
          <text x="18" y="72" className="fill-gray-400" style={{ fontSize: '3px' }}>徐汇区</text>
        </svg>

        {filteredSpots.map((spot) => {
          const Icon = categoryIcons[spot.category];
          const isSelected = spot.id === selectedSpotId;
          const markerStatus = getMarkerStatus(spot);
          const cfg = statusConfig[markerStatus];
          const spotPerfs = performances.filter(
            p => p.spotId === spot.id && (p.status === 'ongoing' || p.status === 'approved')
          );
          const perfCount = spotPerfs.length;

          return (
            <button
              key={spot.id}
              onClick={() => handleSpotClick(spot.id)}
              className={`absolute transform -translate-x-1/2 -translate-y-full transition-all duration-300 ${
                isSelected ? 'z-20 scale-125' : 'z-10 hover:scale-110'
              }`}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            >
              {cfg.pulse && (
                <>
                  <div className={`absolute inset-0 rounded-full ${cfg.bgColor} opacity-20 animate-ping`} style={{ animationDuration: '2s' }} />
                  <div className={`absolute inset-0 rounded-full ${cfg.bgColor} opacity-40`} />
                </>
              )}
              {cfg.breath && (
                <div className={`absolute inset-0 rounded-full ${cfg.bgColor} opacity-30 animate-pulse`} />
              )}
              <div
                className={`relative w-11 h-11 rounded-full ${
                  cfg.hatch ? '' : getCategoryBgColor(spot.category)
                } ${cfg.hatch ? 'border-4 border-dashed border-red-500 bg-white' : ''} ${
                  spot.status === 'maintenance' ? '' : ''
                } flex items-center justify-center shadow-lg border-3 border-white transition-all ${
                  isSelected ? 'ring-4 ring-white/60 shadow-xl' : ''
                } ${cfg.breath ? 'animate-pulse' : ''}`}
                style={cfg.hatch ? { backgroundImage: 'url(#hatch)' } : {}}
              >
                {cfg.hatch ? (
                  <div className="absolute inset-0 rounded-full" style={{ background: 'repeating-linear-gradient(45deg, transparent, transparent 3px, rgba(239,68,68,0.3) 3px, rgba(239,68,68,0.3) 6px)' }} />
                ) : null}
                <Icon size={18} className="text-white relative z-10" />
              </div>

              <div className="absolute -top-1 -right-1 flex flex-col items-end gap-0.5">
                <span className={`text-[9px] px-1.5 py-0.5 rounded-full font-bold text-white shadow-sm ${cfg.bgColor}`}>
                  {cfg.label}
                </span>
                {perfCount > 0 && markerStatus !== 'maintenance' && markerStatus !== 'idle' && (
                  <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-white text-gray-700 shadow-sm font-semibold border border-gray-200">
                    {perfCount}场
                  </span>
                )}
              </div>

              <div className="absolute left-1/2 -translate-x-1/2 mt-1 whitespace-nowrap">
                <span className="text-[10px] bg-white/90 backdrop-blur-sm text-gray-600 px-1.5 py-0.5 rounded shadow-sm border border-gray-100 font-medium">
                  {spot.name.length > 6 ? spot.name.slice(0, 6) + '…' : spot.name}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {selectedSpot && selectedMarkerStatus && (
        <div className="absolute right-4 top-4 w-80 bg-white rounded-2xl shadow-2xl overflow-hidden animate-slide-left max-h-[90%] overflow-y-auto">
          <div className={`h-28 ${currentPerformance ? getCategoryBgColor(currentPerformance.category) : 'bg-gradient-to-r from-gray-400 to-gray-500'} relative`}>
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
            <button
              onClick={() => setSelectedSpotId(null)}
              className="absolute top-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
            >
              <X size={18} />
            </button>
            <div className="absolute bottom-3 left-4 right-4 text-white">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${statusConfig[selectedMarkerStatus].bgColor} shadow-sm`}>
                  {statusConfig[selectedMarkerStatus].label}
                </span>
                {currentPerformance && (
                  <span className="text-xs font-medium bg-white/20 backdrop-blur-sm px-2 py-0.5 rounded-full">
                    {getCategoryText(currentPerformance.category)}
                  </span>
                )}
              </div>
              <h3 className="font-serif font-bold text-lg">{selectedSpot.name}</h3>
            </div>
          </div>

          <div className="p-4 space-y-4">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <MapPin size={14} className="text-gray-400" />
              <span>{selectedSpot.area} · {selectedSpot.address}</span>
            </div>

            <div className="flex items-center gap-4 text-sm">
              <span className="flex items-center gap-1 text-gray-600">
                <Sparkles size={14} className="text-yellow-500" />
                容量 {selectedSpot.capacity}人
              </span>
              <span className="flex items-center gap-1 text-gray-600">
                {categoryIcons[selectedSpot.category] && (() => {
                  const CatIcon = categoryIcons[selectedSpot.category];
                  return <CatIcon size={14} className={getCategoryColor(selectedSpot.category)} />;
                })()}
                {getCategoryText(selectedSpot.category)}
              </span>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-gray-100/50 rounded-xl p-3">
              <h4 className="text-xs font-semibold text-gray-700 mb-2 flex items-center gap-1.5">
                <Power size={12} className="text-gray-500" />
                设施设备
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {(selectedSpot.facilities?.length ? selectedSpot.facilities : defaultFacilities).slice(0, 6).map(fac => {
                  const FacIcon = facilityIcons[fac] || Power;
                  return (
                    <span key={fac} className="inline-flex items-center gap-1 text-[11px] bg-white text-gray-600 px-2 py-1 rounded-lg border border-gray-200 shadow-sm">
                      <FacIcon size={11} className="text-gray-400" />
                      {fac}
                    </span>
                  );
                })}
              </div>
            </div>

            {currentPerformance && artist && (
              <div className="border-t border-gray-100 pt-4">
                <h4 className="text-xs font-semibold text-gray-700 mb-3">
                  {currentPerformance.status === 'ongoing' ? '当前演出' : '即将演出'}
                </h4>
                <div className="flex items-center gap-3">
                  <img
                    src={artist.avatar}
                    alt={artist.name}
                    className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-gray-900 truncate">{artist.name}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${
                        currentPerformance.status === 'ongoing'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}>
                        {getPerformanceStatusText(currentPerformance.status)}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 mt-0.5">
                      <Star size={11} className="text-yellow-400 fill-yellow-400" />
                      <span className="text-xs text-gray-600">{artist.rating}</span>
                      <span className="text-xs text-gray-400">· {artist.type}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Clock size={13} className="text-gray-400" />
                    <span className="font-medium">{currentPerformance.startTime} - {currentPerformance.endTime}</span>
                    {currentPerformance.status === 'ongoing' && (
                      <span className="text-green-600 text-xs font-semibold bg-green-50 px-1.5 py-0.5 rounded">
                        剩余 {getRemainingMinutes(currentPerformance.startTime, currentPerformance.endTime)} 分钟
                      </span>
                    )}
                    <span className="text-xs text-gray-400 ml-auto">
                      {formatDuration(calculateDuration(currentPerformance.startTime, currentPerformance.endTime))}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 line-clamp-2 bg-gray-50 p-2 rounded-lg">
                    {currentPerformance.description}
                  </p>
                  {currentPerformance.equipment?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {currentPerformance.equipment.slice(0, 4).map(eq => (
                        <span key={eq} className="text-[10px] bg-secondary-50 text-secondary-600 px-1.5 py-0.5 rounded">
                          {eq}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex gap-2 mt-4">
                  {userRole === 'citizen' && (
                    <>
                      <button
                        onClick={() => toggleFavorite(currentPerformance.id)}
                        className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium transition-all ${
                          currentPerformance.isFavorited
                            ? 'bg-red-50 text-red-500 border border-red-200'
                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
                        }`}
                      >
                        <Heart size={14} className={currentPerformance.isFavorited ? 'fill-current' : ''} />
                        收藏
                      </button>
                      <button
                        onClick={() => toggleReminder(currentPerformance.id)}
                        className={`flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium transition-all ${
                          currentPerformance.hasReminder
                            ? 'bg-primary-50 text-primary-600 border border-primary-200'
                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-gray-200'
                        }`}
                      >
                        <Bell size={14} className={currentPerformance.hasReminder ? 'fill-current' : ''} />
                        提醒
                      </button>
                      <button
                        onClick={() => setShowTipModal(true)}
                        className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-xs font-medium bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg transition-all"
                      >
                        <Gift size={14} />
                        打赏
                      </button>
                    </>
                  )}
                  {userRole === 'visitor' && (
                    <button className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium bg-gray-100 text-gray-500">
                      登录后可互动
                    </button>
                  )}
                  {userRole === 'artist' && (
                    <button
                      onClick={() => navigate('/schedule')}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium bg-secondary-50 text-secondary-600 hover:bg-secondary-100 border border-secondary-200"
                    >
                      查看排期
                    </button>
                  )}
                </div>
              </div>
            )}

            {selectedMarkerStatus === 'idle' && freeSlots.length > 0 && (
              <div className="border-t border-gray-100 pt-4">
                <h4 className="text-xs font-semibold text-gray-700 mb-3 flex items-center gap-1.5">
                  <Calendar size={12} className="text-blue-500" />
                  空闲时段推荐
                </h4>
                <div className="space-y-2">
                  {freeSlots.map((slot, idx) => (
                    <div key={idx} className="flex items-center justify-between bg-blue-50/60 rounded-lg px-3 py-2 border border-blue-100">
                      <div className="flex items-center gap-2">
                        <Clock size={12} className="text-blue-500" />
                        <span className="text-xs font-medium text-blue-700">{slot.time}</span>
                      </div>
                      <span className="text-[10px] text-blue-600 bg-blue-100 px-1.5 py-0.5 rounded">
                        {slot.label}
                      </span>
                    </div>
                  ))}
                </div>
                {userRole === 'artist' && (
                  <button
                    onClick={() => {
                      setSelectedSpotId(selectedSpot.id);
                      navigate('/artist');
                    }}
                    className="w-full mt-3 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-secondary-500 to-secondary-600 text-white hover:shadow-lg transition-all"
                  >
                    立即申请此点位
                  </button>
                )}
              </div>
            )}

            {selectedMarkerStatus === 'maintenance' && (
              <div className="border-t border-gray-100 pt-4">
                <div className="flex items-center gap-2 bg-red-50 rounded-lg p-3 border border-red-100">
                  <Wrench size={18} className="text-red-500 flex-shrink-0" />
                  <div>
                    <div className="text-sm font-medium text-red-700">设备维护中</div>
                    <div className="text-xs text-red-500 mt-0.5">该点位暂时无法申请和使用</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showTipModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" onClick={() => { setShowTipModal(false); setSelectedFlower(null); setTipMessage(''); setTipSuccess(false); }}>
          <div className="bg-white rounded-2xl p-6 w-96 animate-fade-in" onClick={(e) => e.stopPropagation()}>
            {tipSuccess ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                  <Check size={32} className="text-green-500" />
                </div>
                <h3 className="font-serif font-bold text-xl mb-2">打赏成功！</h3>
                <p className="text-gray-500 text-sm">感谢您的支持，艺人会收到您的心意</p>
                <button
                  onClick={() => { setShowTipModal(false); setSelectedFlower(null); setTipMessage(''); setTipSuccess(false); }}
                  className="mt-6 w-full py-2.5 rounded-lg font-medium bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg transition-all"
                >
                  完成
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-serif font-bold text-xl">送一束花给TA</h3>
                  <button
                    onClick={() => { setShowTipModal(false); setSelectedFlower(null); setTipMessage(''); }}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-3 mb-4">
                  {flowerOptions.map((flower) => {
                    const isSelected = selectedFlower?.name === flower.name;
                    return (
                      <button
                        key={flower.name}
                        onClick={() => setSelectedFlower(flower)}
                        className={`flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all ${
                          isSelected
                            ? 'bg-primary-50 border-primary-500 shadow-md'
                            : 'bg-gray-50 border-transparent hover:bg-gray-100'
                        }`}
                      >
                        <span className="text-3xl">{flower.emoji}</span>
                        <span className={`text-sm font-medium ${isSelected ? 'text-primary-600' : 'text-gray-700'}`}>{flower.name}</span>
                        <span className="text-xs text-primary-600">{flower.price}花币</span>
                      </button>
                    );
                  })}
                </div>

                {selectedFlower && (
                  <div className="mb-4">
                    <label className="text-xs text-gray-500 mb-2 block">留言（选填）</label>
                    <input
                      type="text"
                      value={tipMessage}
                      onChange={(e) => setTipMessage(e.target.value)}
                      placeholder="说点什么鼓励一下..."
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-sm"
                    />
                  </div>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={() => { setShowTipModal(false); setSelectedFlower(null); setTipMessage(''); }}
                    className="flex-1 py-2.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors text-sm"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      if (selectedFlower) {
                        setTipSuccess(true);
                      }
                    }}
                    disabled={!selectedFlower}
                    className={`flex-1 py-2.5 rounded-lg font-medium text-sm transition-all ${
                      selectedFlower
                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg hover:shadow-primary-500/30'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {selectedFlower ? `确认打赏 ${selectedFlower.price}花币` : '请选择花束'}
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      <style>{`
        @keyframes marker-ping {
          75%, 100% { transform: scale(2); opacity: 0; }
        }
      `}</style>
    </div>
  );
}
