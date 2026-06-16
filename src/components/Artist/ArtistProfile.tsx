import { Star, Users, Heart, Share2, Play, Calendar, MapPin } from 'lucide-react';
import { getArtistById, getSpotById, useAppStore } from '../../store/useAppStore';
import { getCategoryBgColor, getCategoryText, formatNumber } from '../../utils/format';
import { reviews } from '../../data/reviews';

interface ArtistProfileProps {
  artistId: string;
}

export default function ArtistProfile({ artistId }: ArtistProfileProps) {
  const artist = getArtistById(artistId);
  const { performances } = useAppStore();
  const artistPerformances = performances.filter((p) => p.artistId === artistId && p.status !== 'rejected');
  const artistReviews = reviews.filter((r) => r.artistId === artistId);
  const upcomingPerformances = artistPerformances.filter((p) => p.status === 'approved').slice(0, 3);

  if (!artist) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="relative mb-6">
        <div className={`h-48 ${getCategoryBgColor(artist.category)} rounded-2xl relative overflow-hidden`}>
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <span className="inline-block px-3 py-1 bg-white/20 backdrop-blur-sm text-white text-sm rounded-full mb-2">
              {getCategoryText(artist.category)}
            </span>
            <h1 className="font-serif font-bold text-3xl text-white">{artist.name}</h1>
            <p className="text-white/80 mt-1">{artist.type}</p>
          </div>
        </div>
        <div className="absolute -bottom-10 right-6">
          <img
            src={artist.avatar}
            alt={artist.name}
            className="w-24 h-24 rounded-2xl border-4 border-white shadow-xl object-cover"
          />
        </div>
      </div>

      <div className="flex items-center gap-6 mb-6 pl-6">
        <div className="flex items-center gap-1.5">
          <Star size={18} className="text-yellow-400 fill-yellow-400" />
          <span className="font-semibold">{artist.rating}</span>
          <span className="text-gray-400 text-sm">({artist.reviewCount}评价)</span>
        </div>
        <div className="flex items-center gap-1.5 text-gray-600">
          <Users size={18} />
          <span>{formatNumber(artist.followers)} 粉丝</span>
        </div>
        <button className="ml-auto px-6 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors">
          + 关注
        </button>
        <button className="p-2.5 rounded-xl bg-gray-100 hover:bg-gray-200 transition-colors">
          <Share2 size={20} className="text-gray-600" />
        </button>
      </div>

      <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100">
        <h3 className="font-serif font-bold text-lg mb-3">艺人介绍</h3>
        <p className="text-gray-600 leading-relaxed">{artist.description}</p>
        <div className="flex flex-wrap gap-2 mt-4">
          {artist.tags.map((tag) => (
            <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
              #{tag}
            </span>
          ))}
        </div>
      </div>

      {artist.videoThumbnails.length > 0 && (
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100">
          <h3 className="font-serif font-bold text-lg mb-4">表演视频</h3>
          <div className="grid grid-cols-3 gap-4">
            {artist.videoThumbnails.map((thumb, index) => (
              <div key={index} className="relative aspect-video rounded-xl overflow-hidden group cursor-pointer">
                <img src={thumb} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                    <Play size={20} className="text-primary-500 ml-1" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {upcomingPerformances.length > 0 && (
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm border border-gray-100">
          <h3 className="font-serif font-bold text-lg mb-4">
            <Calendar size={20} className="inline mr-2 text-primary-500" />
            即将演出
          </h3>
          <div className="space-y-3">
            {upcomingPerformances.map((perf) => {
              const spot = getSpotById(perf.spotId);
              return (
                <div key={perf.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-xl">
                  <div className={`w-12 h-12 rounded-xl ${getCategoryBgColor(perf.category)} flex items-center justify-center text-white font-bold`}>
                    {perf.startTime.slice(0, 5)}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{perf.type}</div>
                    <div className="text-sm text-gray-500 flex items-center gap-1">
                      <MapPin size={12} />
                      {spot?.name}
                    </div>
                  </div>
                  <button className="px-4 py-1.5 text-sm bg-primary-50 text-primary-600 rounded-lg font-medium">
                    预约
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-serif font-bold text-lg">观众评价</h3>
          <span className="text-sm text-gray-500">共 {artistReviews.length} 条</span>
        </div>
        <div className="space-y-4">
          {artistReviews.slice(0, 3).map((review) => (
            <div key={review.id} className="pb-4 border-b border-gray-100 last:border-0 last:pb-0">
              <div className="flex items-center gap-3 mb-2">
                <img src={review.userAvatar} alt="" className="w-10 h-10 rounded-full object-cover" />
                <div className="flex-1">
                  <div className="font-medium text-sm">{review.userName}</div>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        size={12}
                        className={i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}
                      />
                    ))}
                  </div>
                </div>
                <span className="text-xs text-gray-400">{review.createdAt}</span>
              </div>
              <p className="text-sm text-gray-600 pl-13">{review.content}</p>
              <div className="flex items-center gap-4 mt-2 pl-13">
                <button className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors">
                  <Heart size={12} />
                  {review.likes}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
