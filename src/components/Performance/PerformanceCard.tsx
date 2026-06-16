import { useNavigate } from 'react-router-dom';
import { Music, Theater, Palette, Clock, MapPin, Heart, Bell, Star } from 'lucide-react';
import type { Performance } from '../../types';
import { getArtistById, getSpotById } from '../../store/useAppStore';
import { getCategoryBgColor, getCategoryText, formatDuration, calculateDuration } from '../../utils/format';
import { useAppStore } from '../../store/useAppStore';

interface PerformanceCardProps {
  performance: Performance;
  showTime?: boolean;
  compact?: boolean;
}

const categoryIcons = {
  music: Music,
  performance: Theater,
  painting: Palette,
};

export default function PerformanceCard({ performance, showTime = false, compact = false }: PerformanceCardProps) {
  const navigate = useNavigate();
  const artist = getArtistById(performance.artistId);
  const spot = getSpotById(performance.spotId);
  const { toggleFavorite, toggleReminder, userRole } = useAppStore();

  const CategoryIcon = categoryIcons[performance.category];
  const statusColors: Record<string, string> = {
    ongoing: 'bg-green-500',
    approved: 'bg-blue-500',
    pending: 'bg-yellow-500',
    completed: 'bg-gray-400',
    rejected: 'bg-red-500',
  };
  const statusText: Record<string, string> = {
    ongoing: '进行中',
    approved: '已批准',
    pending: '待审核',
    completed: '已结束',
    rejected: '已驳回',
  };

  const handleCardClick = () => {
    navigate(`/performance/${performance.id}`);
  };

  if (compact) {
    return (
      <div
        className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 card-hover cursor-pointer"
        onClick={handleCardClick}
      >
        <div className="flex items-start gap-3">
          <div className={`w-10 h-10 rounded-lg ${getCategoryBgColor(performance.category)} flex items-center justify-center flex-shrink-0`}>
            <CategoryIcon size={18} className="text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h4 className="font-medium text-gray-900 truncate">{performance.type}</h4>
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${statusColors[performance.status]}`} />
            </div>
            <p className="text-sm text-gray-500 truncate">{artist?.name}</p>
            <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
              <span className="flex items-center gap-1">
                <Clock size={12} />
                {performance.startTime}
              </span>
              <span className="flex items-center gap-1">
                <MapPin size={12} />
                {spot?.name}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden card-hover cursor-pointer"
      onClick={handleCardClick}
    >
      <div className={`h-2 ${getCategoryBgColor(performance.category)}`} />
      <div className="p-5">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            {artist && (
              <img
                src={artist.avatar}
                alt={artist.name}
                className="w-12 h-12 rounded-full object-cover border-2 border-white shadow-sm"
              />
            )}
            <div>
              <h3 className="font-serif font-bold text-lg text-gray-900">{performance.type}</h3>
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <span>{artist?.name}</span>
                <span className="text-gray-300">|</span>
                <span className={`tag tag-${performance.category}`}>
                  {getCategoryText(performance.category)}
                </span>
              </div>
            </div>
          </div>
          <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${statusColors[performance.status]}`}>
            {statusText[performance.status]}
          </span>
        </div>

        <p className="text-sm text-gray-600 mb-4 line-clamp-2">{performance.description}</p>

        <div className="flex items-center gap-4 text-sm text-gray-500 mb-4">
          <div className="flex items-center gap-1.5">
            <Clock size={14} />
            <span>{performance.startTime} - {performance.endTime}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <MapPin size={14} />
            <span className="truncate max-w-32">{spot?.name}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-gray-400">时长：</span>
            <span>{formatDuration(calculateDuration(performance.startTime, performance.endTime))}</span>
          </div>
        </div>

        {artist && (
          <div className="flex items-center gap-1 mb-4">
            <Star size={14} className="text-yellow-400 fill-yellow-400" />
            <span className="text-sm text-gray-600">{artist.rating}</span>
            <span className="text-xs text-gray-400">({artist.reviewCount}条评价)</span>
            <span className="text-xs text-gray-400 ml-auto">❤️ {performance.likes} 人想看</span>
          </div>
        )}

        {userRole === 'citizen' && (
          <div className="flex gap-2">
            <button
              onClick={(e) => { e.stopPropagation(); toggleFavorite(performance.id); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                performance.isFavorited
                  ? 'bg-red-50 text-red-500 border border-red-200'
                  : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <Heart size={16} className={performance.isFavorited ? 'fill-current' : ''} />
              {performance.isFavorited ? '已收藏' : '收藏'}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); toggleReminder(performance.id); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                performance.hasReminder
                  ? 'bg-primary-50 text-primary-600 border border-primary-200'
                  : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
              }`}
            >
              <Bell size={16} className={performance.hasReminder ? 'fill-current' : ''} />
              {performance.hasReminder ? '已设提醒' : '预约提醒'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
