import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Music, Theater, Palette, MapPin, Clock, Star, Heart, Bell, Share2, Gift, Check, X } from 'lucide-react';
import { useAppStore, getArtistById, getSpotById } from '../../store/useAppStore';
import { getCategoryText, getCategoryColor, getCategoryBgColor, getRemainingMinutes, formatDuration, calculateDuration } from '../../utils/format';
import type { PerformanceSpot, PerformanceCategory } from '../../types';

interface MapViewProps {
  spots: PerformanceSpot[];
}

const categoryIcons: Record<PerformanceCategory, typeof Music> = {
  music: Music,
  performance: Theater,
  painting: Palette,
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

  const [showTipModal, setShowTipModal] = useState(false);
  const [selectedFlower, setSelectedFlower] = useState<typeof flowerOptions[0] | null>(null);
  const [tipMessage, setTipMessage] = useState('');
  const [tipSuccess, setTipSuccess] = useState(false);

  const selectedSpot = selectedSpotId ? getSpotById(selectedSpotId) : null;
  const spotPerformances = selectedSpotId
    ? performances.filter((p) => p.spotId === selectedSpotId && (p.status === 'ongoing' || p.status === 'approved'))
    : [];

  const currentPerformance = spotPerformances.find((p) => p.status === 'ongoing') || spotPerformances[0];
  const artist = currentPerformance ? getArtistById(currentPerformance.artistId) : null;

  const handleSpotClick = (spotId: string) => {
    setSelectedSpotId(spotId === selectedSpotId ? null : spotId);
  };

  return (
    <div className="relative w-full h-full">
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-green-50 to-amber-50 rounded-2xl overflow-hidden">
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          <defs>
            <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke="rgba(100,150,200,0.15)" strokeWidth="0.3" />
            </pattern>
          </defs>
          <rect width="100" height="100" fill="url(#grid)" />

          <path
            d="M0,30 Q25,20 50,35 T100,30"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="2"
            opacity="0.4"
          />
          <path
            d="M0,60 Q30,50 60,65 T100,55"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="1.5"
            opacity="0.3"
          />

          <rect x="10" y="20" width="15" height="10" fill="#E5E7EB" rx="1" opacity="0.6" />
          <rect x="60" y="15" width="20" height="15" fill="#D1D5DB" rx="1" opacity="0.5" />
          <rect x="30" y="60" width="18" height="12" fill="#E5E7EB" rx="1" opacity="0.6" />
          <rect x="70" y="55" width="15" height="20" fill="#D1D5DB" rx="1" opacity="0.5" />

          <text x="48" y="50" className="fill-gray-400 text-[3px]" style={{ fontSize: '3px' }}>黄浦区</text>
          <text x="22" y="42" className="fill-gray-400 text-[3px]" style={{ fontSize: '3px' }}>静安区</text>
          <text x="12" y="65" className="fill-gray-400 text-[3px]" style={{ fontSize: '3px' }}>长宁区</text>
          <text x="72" y="40" className="fill-gray-400 text-[3px]" style={{ fontSize: '3px' }}>浦东新区</text>
          <text x="28" y="18" className="fill-gray-400 text-[3px]" style={{ fontSize: '3px' }}>杨浦区</text>
          <text x="18" y="72" className="fill-gray-400 text-[3px]" style={{ fontSize: '3px' }}>徐汇区</text>
        </svg>

        {spots.map((spot) => {
          const Icon = categoryIcons[spot.category];
          const isSelected = spot.id === selectedSpotId;
          const hasPerformance = performances.some(
            (p) => p.spotId === spot.id && (p.status === 'ongoing' || p.status === 'approved')
          );
          const isOngoing = performances.some((p) => p.spotId === spot.id && p.status === 'ongoing');

          return (
            <button
              key={spot.id}
              onClick={() => handleSpotClick(spot.id)}
              className={`absolute transform -translate-x-1/2 -translate-y-full transition-all duration-300 ${
                isSelected ? 'z-20 scale-125' : 'z-10 hover:scale-110'
              }`}
              style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
            >
              {isOngoing && (
                <div
                  className={`absolute inset-0 rounded-full ${getCategoryBgColor(spot.category)} opacity-30 marker-pulse`}
                />
              )}
              <div
                className={`relative w-10 h-10 rounded-full ${getCategoryBgColor(spot.category)} ${
                  spot.status === 'maintenance' ? 'grayscale opacity-50' : ''
                } flex items-center justify-center shadow-lg border-2 border-white transition-all ${
                  isSelected ? 'ring-4 ring-white/50' : ''
                }`}
              >
                <Icon size={18} className="text-white" />
              </div>
              {isOngoing && (
                <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                  <span className="text-[10px] bg-green-500 text-white px-1.5 py-0.5 rounded-full font-medium">
                    直播中
                  </span>
                </div>
              )}
              {!hasPerformance && spot.status === 'available' && (
                <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                  <span className="text-[10px] bg-gray-500 text-white px-1.5 py-0.5 rounded-full font-medium">
                    空闲
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {selectedSpot && currentPerformance && (
        <div className="absolute right-4 top-4 w-80 bg-white rounded-2xl shadow-2xl overflow-hidden animate-slide-left">
          <div className={`h-24 ${getCategoryBgColor(currentPerformance.category)} relative`}>
            <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
            <button
              onClick={() => setSelectedSpotId(null)}
              className="absolute top-3 right-3 w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
            >
              <span className="text-xl leading-none">×</span>
            </button>
            <div className="absolute bottom-3 left-4 text-white">
              <span className="text-xs font-medium bg-white/20 px-2 py-0.5 rounded-full">
                {getCategoryText(currentPerformance.category)}
              </span>
              <h3 className="font-serif font-bold text-xl mt-1">{selectedSpot.name}</h3>
            </div>
          </div>

          <div className="p-4">
            {artist && (
              <div className="flex items-center gap-3 mb-4">
                <img
                  src={artist.avatar}
                  alt={artist.name}
                  className="w-12 h-12 rounded-full object-cover border-2 border-white shadow"
                />
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">{artist.name}</span>
                    <span className="text-xs text-gray-500">{artist.type}</span>
                  </div>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Star size={12} className="text-yellow-400 fill-yellow-400" />
                    <span className="text-xs text-gray-600">{artist.rating}</span>
                    <span className="text-xs text-gray-400">· {artist.reviewCount}条评价</span>
                  </div>
                </div>
              </div>
            )}

            <div className="space-y-3 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock size={14} />
                <span>{currentPerformance.startTime} - {currentPerformance.endTime}</span>
                {currentPerformance.status === 'ongoing' && (
                  <span className="text-green-600 text-xs font-medium">
                    (剩余 {getRemainingMinutes(currentPerformance.startTime, currentPerformance.endTime)} 分钟)
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <MapPin size={14} />
                <span>{selectedSpot.address}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Clock size={14} />
                <span>时长：{formatDuration(calculateDuration(currentPerformance.startTime, currentPerformance.endTime))}</span>
              </div>
            </div>

            <p className="text-sm text-gray-600 mb-4 line-clamp-2">{currentPerformance.description}</p>

            {currentPerformance.equipment && currentPerformance.equipment.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-4">
                {currentPerformance.equipment.map((eq) => (
                  <span key={eq} className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                    {eq}
                  </span>
                ))}
              </div>
            )}

            <div className="flex gap-2">
              {userRole === 'citizen' && (
                <>
                  <button
                    onClick={() => toggleFavorite(currentPerformance.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      currentPerformance.isFavorited
                        ? 'bg-red-50 text-red-500'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Heart size={16} className={currentPerformance.isFavorited ? 'fill-current' : ''} />
                    收藏
                  </button>
                  <button
                    onClick={() => toggleReminder(currentPerformance.id)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium transition-all ${
                      currentPerformance.hasReminder
                        ? 'bg-primary-50 text-primary-600'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Bell size={16} className={currentPerformance.hasReminder ? 'fill-current' : ''} />
                    提醒
                  </button>
                  <button
                    onClick={() => setShowTipModal(true)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-lg text-sm font-medium bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg transition-all"
                  >
                    <Gift size={16} />
                    打赏
                  </button>
                </>
              )}
              {userRole === 'visitor' && (
                <button className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium bg-gray-100 text-gray-500">
                  登录后可收藏和打赏
                </button>
              )}
              {userRole === 'artist' && (
                <button
                  onClick={() => navigate('/artist')}
                  className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium bg-secondary-50 text-secondary-600 hover:bg-secondary-100 transition-colors"
                >
                  <Share2 size={16} />
                  查看详情
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {selectedSpot && !currentPerformance && (
        <div className="absolute right-4 top-4 w-72 bg-white rounded-2xl shadow-2xl p-5 animate-slide-left">
          <h3 className="font-serif font-bold text-lg text-gray-900 mb-2">{selectedSpot.name}</h3>
          <p className="text-sm text-gray-500 mb-4">{selectedSpot.address}</p>
          <div className="flex items-center gap-4 text-sm text-gray-600 mb-4">
            <span className={`tag ${getCategoryColor(selectedSpot.category).replace('text-', 'tag-').replace('yellow-600', 'performance')}`}>
              {getCategoryText(selectedSpot.category)}
            </span>
            <span>容量: {selectedSpot.capacity}人</span>
          </div>
          <p className="text-sm text-gray-500">
            当前时段暂无表演
          </p>
          {userRole === 'artist' && (
            <button
              onClick={() => navigate('/artist')}
              className="w-full mt-4 btn-primary"
            >
              申请此点位
            </button>
          )}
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
                  className="mt-6 btn-primary w-full"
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
                    className="flex-1 py-2.5 rounded-lg border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors"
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
                    className={`flex-1 py-2.5 rounded-lg font-medium transition-all ${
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
    </div>
  );
}
