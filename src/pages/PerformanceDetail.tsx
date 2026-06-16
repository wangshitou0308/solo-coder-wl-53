import { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Heart, Bell, Navigation, Share2, Star, Clock, MapPin, Users,
  X, Send, Image, Tag, ChevronLeft, Gift, Coins, ThumbsUp,
  Music, Theater, Palette, Camera
} from 'lucide-react';
import { useAppStore, getArtistById, getSpotById, getReviewsByPerformanceId, getTipsByPerformanceId } from '../store/useAppStore';
import { getCategoryBgColor, getCategoryText, formatDuration, calculateDuration } from '../utils/format';
import type { PerformanceCategory } from '../types';

const categoryIcons = {
  music: Music,
  performance: Theater,
  painting: Palette,
};

const flowerBouquets = [
  { id: 'rose', name: '玫瑰', emoji: '🌹', price: 10, color: 'from-red-400 to-red-500' },
  { id: 'sunflower', name: '向日葵', emoji: '🌻', price: 20, color: 'from-yellow-400 to-yellow-500' },
  { id: 'tulip', name: '郁金香', emoji: '🌷', price: 30, color: 'from-pink-400 to-pink-500' },
  { id: 'lily', name: '百合', emoji: '💐', price: 50, color: 'from-purple-400 to-purple-500' },
  { id: 'bouquet', name: '花束', emoji: '🌸', price: 100, color: 'from-primary-400 to-primary-500' },
  { id: 'wreath', name: '花环', emoji: '🏵️', price: 200, color: 'from-amber-400 to-orange-500' },
];

const reviewTags = ['专业', '精彩', '治愈', '感动', '有趣', '推荐', '氛围好', '值得一看'];

export default function PerformanceDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const {
    performances, citizen, userRole, toggleFavorite, toggleReminder,
    addReview, spendFlowerCoins, addTip
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<'artist' | 'reviews' | 'spot'>('artist');
  const [showTipModal, setShowTipModal] = useState(false);
  const [selectedFlower, setSelectedFlower] = useState(flowerBouquets[0]);
  const [tipMessage, setTipMessage] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewContent, setReviewContent] = useState('');
  const [reviewImages, setReviewImages] = useState<string[]>([]);
  const [selectedReviewTags, setSelectedReviewTags] = useState<string[]>([]);
  const [showShareToast, setShowShareToast] = useState(false);

  const performance = performances.find(p => p.id === id);
  const artist = performance ? getArtistById(performance.artistId) : null;
  const spot = performance ? getSpotById(performance.spotId) : null;
  const reviews = performance ? getReviewsByPerformanceId(performance.id) : [];
  const tips = performance ? getTipsByPerformanceId(performance.id) : [];

  const ratingDistribution = useMemo(() => {
    const dist = [0, 0, 0, 0, 0];
    reviews.forEach(r => {
      if (r.rating >= 1 && r.rating <= 5) {
        dist[r.rating - 1]++;
      }
    });
    return dist.reverse();
  }, [reviews]);

  const totalReviews = reviews.length;
  const avgRating = totalReviews > 0
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1)
    : '0.0';

  if (!performance || !artist || !spot) {
    return (
      <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold text-gray-700 mb-2">表演不存在</h2>
          <button onClick={() => navigate(-1)} className="text-primary-600 hover:underline">
            返回上一页
          </button>
        </div>
      </div>
    );
  }

  const CategoryIcon = categoryIcons[performance.category as PerformanceCategory];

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

  const handleShare = () => {
    setShowShareToast(true);
    setTimeout(() => setShowShareToast(false), 2000);
  };

  const handleTip = () => {
    if (userRole !== 'citizen') {
      alert('请切换到市民视角');
      return;
    }
    if (citizen.flowerCoinBalance < selectedFlower.price) {
      alert('花币余额不足，请先充值');
      return;
    }
    const success = spendFlowerCoins(selectedFlower.price, `打赏${artist.name}`, performance.id);
    if (success) {
      addTip({
        performanceId: performance.id,
        artistId: artist.id,
        userName: citizen.name,
        userAvatar: citizen.avatar,
        amount: selectedFlower.price,
        flowerType: selectedFlower.name,
        flowerEmoji: selectedFlower.emoji,
        message: tipMessage,
      });
      setShowTipModal(false);
      setTipMessage('');
    }
  };

  const handleSubmitReview = () => {
    if (userRole !== 'citizen') {
      alert('请切换到市民视角');
      return;
    }
    if (!reviewContent.trim()) {
      alert('请输入评价内容');
      return;
    }
    addReview({
      performanceId: performance.id,
      artistId: artist.id,
      userName: citizen.name,
      userAvatar: citizen.avatar,
      rating: reviewRating,
      content: reviewContent,
      images: reviewImages.length > 0 ? reviewImages : undefined,
      tags: selectedReviewTags.length > 0 ? selectedReviewTags : undefined,
    });
    setReviewContent('');
    setReviewRating(5);
    setReviewImages([]);
    setSelectedReviewTags([]);
  };

  const toggleReviewTag = (tag: string) => {
    setSelectedReviewTags(prev =>
      prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]
    );
  };

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6 transition-colors"
        >
          <ChevronLeft size={20} />
          <span>返回</span>
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div className={`h-2 ${getCategoryBgColor(performance.category)}`} />
          <div className="p-6">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-start gap-4">
                <div className={`w-14 h-14 rounded-xl ${getCategoryBgColor(performance.category)} flex items-center justify-center flex-shrink-0`}>
                  <CategoryIcon size={28} className="text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h1 className="font-serif font-bold text-2xl text-gray-900">{performance.type}</h1>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium text-white ${statusColors[performance.status]}`}>
                      {statusText[performance.status]}
                    </span>
                    <span className={`tag tag-${performance.category}`}>
                      {getCategoryText(performance.category)}
                    </span>
                  </div>
                  <p className="text-gray-600">{performance.description}</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-6 pb-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <Clock size={18} className="text-gray-400" />
                <div>
                  <div className="text-sm font-medium text-gray-900">{performance.date}</div>
                  <div className="text-xs text-gray-500">
                    {performance.startTime} - {performance.endTime}
                    <span className="ml-2 text-gray-400">
                      ({formatDuration(calculateDuration(performance.startTime, performance.endTime))})
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <MapPin size={18} className="text-gray-400" />
                <div>
                  <div className="text-sm font-medium text-gray-900">{spot.name}</div>
                  <div className="text-xs text-gray-500">{spot.address}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Users size={18} className="text-gray-400" />
                <div>
                  <div className="text-sm font-medium text-gray-900">{spot.capacity}人</div>
                  <div className="text-xs text-gray-500">容纳人数</div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between pt-6">
              <div className="flex items-center gap-4">
                <img
                  src={artist.avatar}
                  alt={artist.name}
                  className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-sm"
                />
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="font-serif font-bold text-lg">{artist.name}</h3>
                    <span className="text-xs text-gray-400">{artist.type}</span>
                  </div>
                  <div className="flex items-center gap-3 mt-1 text-sm">
                    <div className="flex items-center gap-1">
                      <Star size={14} className="text-yellow-400 fill-yellow-400" />
                      <span className="font-medium text-gray-700">{artist.rating}</span>
                    </div>
                    <span className="text-gray-300">|</span>
                    <span className="text-gray-500">{artist.reviewCount}条评价</span>
                    <span className="text-gray-300">|</span>
                    <span className="text-gray-500">{artist.followers}粉丝</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {userRole === 'citizen' && (
                  <>
                    <button
                      onClick={() => toggleFavorite(performance.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        performance.isFavorited
                          ? 'bg-red-50 text-red-500 border border-red-200'
                          : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <Heart size={18} className={performance.isFavorited ? 'fill-current' : ''} />
                      {performance.isFavorited ? '已收藏' : '收藏'}
                    </button>
                    <button
                      onClick={() => toggleReminder(performance.id)}
                      className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                        performance.hasReminder
                          ? 'bg-primary-50 text-primary-600 border border-primary-200'
                          : 'bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100'
                      }`}
                    >
                      <Bell size={18} className={performance.hasReminder ? 'fill-current' : ''} />
                      {performance.hasReminder ? '已提醒' : '提醒'}
                    </button>
                  </>
                )}
                <button className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 transition-all">
                  <Navigation size={18} />
                  导航
                </button>
                <button
                  onClick={handleShare}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-gray-50 text-gray-600 border border-gray-200 hover:bg-gray-100 transition-all"
                >
                  <Share2 size={18} />
                  分享
                </button>
                {userRole === 'citizen' && (
                  <button
                    onClick={() => setShowTipModal(true)}
                    className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-medium bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg hover:shadow-primary-500/30 transition-all"
                  >
                    <Gift size={18} />
                    打赏
                  </button>
                )}
              </div>
            </div>

            {userRole === 'citizen' && (
              <div className="mt-4 flex items-center gap-2 px-4 py-3 bg-secondary-50 rounded-xl">
                <Coins size={18} className="text-primary-500" />
                <span className="text-sm text-gray-600">花币余额：</span>
                <span className="font-bold text-primary-600">{citizen.flowerCoinBalance}</span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="flex border-b border-gray-100">
            {[
              { id: 'artist', label: '艺人介绍' },
              { id: 'reviews', label: `历史评价 (${reviews.length})` },
              { id: 'spot', label: '点位环境' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex-1 py-4 text-sm font-medium transition-colors relative ${
                  activeTab === tab.id
                    ? 'text-primary-600'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-0.5 bg-primary-500 rounded-full" />
                )}
              </button>
            ))}
          </div>

          <div className="p-6">
            {activeTab === 'artist' && (
              <div className="animate-fade-in">
                <div className="mb-6">
                  <h4 className="font-serif font-bold text-lg mb-3">艺人简介</h4>
                  <p className="text-gray-600 leading-relaxed">{artist.description}</p>
                </div>

                <div className="mb-6">
                  <h4 className="font-serif font-bold text-lg mb-3">标签</h4>
                  <div className="flex flex-wrap gap-2">
                    {artist.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-4 py-1.5 bg-gray-100 text-gray-600 text-sm rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-serif font-bold text-lg mb-3">作品集</h4>
                  {artist.videoThumbnails.length > 0 ? (
                    <div className="grid grid-cols-3 gap-4">
                      {artist.videoThumbnails.map((thumb, i) => (
                        <div key={i} className="aspect-video rounded-xl overflow-hidden relative group cursor-pointer">
                          <img src={thumb} alt="" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
                          <div className="absolute inset-0 bg-black/30 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <div className="w-12 h-12 rounded-full bg-white/90 flex items-center justify-center">
                              <svg className="w-6 h-6 text-gray-800 ml-1" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z" />
                              </svg>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-400 text-sm">暂无作品</p>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'reviews' && (
              <div className="animate-fade-in">
                <div className="grid grid-cols-3 gap-6 mb-8 pb-8 border-b border-gray-100">
                  <div className="text-center">
                    <div className="text-4xl font-bold text-gray-900 mb-1">{avgRating}</div>
                    <div className="flex items-center justify-center gap-1 mb-1">
                      {[1, 2, 3, 4, 5].map(i => (
                        <Star
                          key={i}
                          size={16}
                          className={i <= Math.round(parseFloat(avgRating)) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                        />
                      ))}
                    </div>
                    <div className="text-sm text-gray-500">共{totalReviews}条评价</div>
                  </div>
                  <div className="col-span-2 space-y-2">
                    {[5, 4, 3, 2, 1].map((star, idx) => {
                      const count = ratingDistribution[idx];
                      const pct = totalReviews > 0 ? (count / totalReviews) * 100 : 0;
                      return (
                        <div key={star} className="flex items-center gap-3">
                          <div className="flex items-center gap-1 w-12">
                            <span className="text-xs text-gray-500">{star}</span>
                            <Star size={12} className="text-yellow-400 fill-yellow-400" />
                          </div>
                          <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div className="h-full bg-yellow-400 rounded-full" style={{ width: `${pct}%` }} />
                          </div>
                          <span className="text-xs text-gray-400 w-8">{count}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {userRole === 'citizen' && (
                  <div className="mb-8 pb-8 border-b border-gray-100">
                    <h4 className="font-serif font-bold text-lg mb-4">发布评价</h4>
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="text-sm text-gray-600">评分：</span>
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map(i => (
                            <button
                              key={i}
                              onClick={() => setReviewRating(i)}
                              className="transition-transform hover:scale-110"
                            >
                              <Star
                                size={24}
                                className={i <= reviewRating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                              />
                            </button>
                          ))}
                        </div>
                        <span className="text-sm text-gray-500">{reviewRating}分</span>
                      </div>

                      <textarea
                        value={reviewContent}
                        onChange={(e) => setReviewContent(e.target.value)}
                        placeholder="分享你的观看体验..."
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none"
                      />

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <Tag size={16} className="text-gray-400" />
                          <span className="text-sm text-gray-600">选择标签：</span>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {reviewTags.map(tag => (
                            <button
                              key={tag}
                              onClick={() => toggleReviewTag(tag)}
                              className={`px-3 py-1.5 rounded-full text-sm transition-all ${
                                selectedReviewTags.includes(tag)
                                  ? 'bg-primary-100 text-primary-600 border border-primary-300'
                                  : 'bg-gray-100 text-gray-600 border border-transparent hover:bg-gray-200'
                              }`}
                            >
                              #{tag}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <button className="flex items-center gap-2 px-4 py-2 border border-dashed border-gray-300 rounded-lg text-gray-500 hover:border-primary-400 hover:text-primary-500 transition-colors">
                          <Image size={18} />
                          <Camera size={18} />
                          <span className="text-sm">上传图片</span>
                        </button>
                        <button
                          onClick={handleSubmitReview}
                          disabled={!reviewContent.trim()}
                          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-medium transition-all ${
                            reviewContent.trim()
                              ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg hover:shadow-primary-500/30'
                              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                          }`}
                        >
                          <Send size={18} />
                          发布评价
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                <div className="space-y-6">
                  {reviews.length > 0 ? (
                    reviews.map(review => (
                      <div key={review.id} className="pb-6 border-b border-gray-100 last:border-0 last:pb-0">
                        <div className="flex items-start gap-3">
                          <img
                            src={review.userAvatar}
                            alt={review.userName}
                            className="w-10 h-10 rounded-full object-cover flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between mb-2">
                              <div>
                                <span className="font-medium text-gray-900">{review.userName}</span>
                                <span className="ml-2 text-xs text-gray-400">{review.createdAt}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                {[1, 2, 3, 4, 5].map(i => (
                                  <Star
                                    key={i}
                                    size={14}
                                    className={i <= review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}
                                  />
                                ))}
                              </div>
                            </div>
                            <p className="text-gray-600 text-sm leading-relaxed mb-3">{review.content}</p>
                            {review.tags && review.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mb-3">
                                {review.tags.map(tag => (
                                  <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-500 text-xs rounded-full">
                                    #{tag}
                                  </span>
                                ))}
                              </div>
                            )}
                            {review.images && review.images.length > 0 && (
                              <div className="grid grid-cols-4 gap-2 mb-3">
                                {review.images.map((img, i) => (
                                  <img key={i} src={img} alt="" className="aspect-square rounded-lg object-cover" />
                                ))}
                              </div>
                            )}
                            <div className="flex items-center gap-4">
                              <button className="flex items-center gap-1 text-xs text-gray-400 hover:text-primary-500 transition-colors">
                                <ThumbsUp size={14} />
                                <span>{review.likes}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <p className="text-gray-400">暂无评价，快来发布第一条评价吧～</p>
                    </div>
                  )}
                </div>

                {tips.length > 0 && (
                  <div className="mt-8 pt-8 border-t border-gray-100">
                    <h4 className="font-serif font-bold text-lg mb-4">打赏记录</h4>
                    <div className="space-y-3">
                      {tips.slice(0, 5).map(tip => (
                        <div key={tip.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                          <span className="text-2xl">{tip.flowerEmoji || '🎁'}</span>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm text-gray-900">{tip.userName}</span>
                              <span className="text-xs text-primary-600 font-medium">
                                送出{tip.flowerType} × {tip.amount}
                              </span>
                            </div>
                            {tip.message && (
                              <p className="text-xs text-gray-500 mt-0.5">{tip.message}</p>
                            )}
                          </div>
                          <span className="text-xs text-gray-400">{tip.createdAt}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'spot' && (
              <div className="animate-fade-in">
                <div className="mb-6">
                  <h4 className="font-serif font-bold text-lg mb-4">点位环境</h4>
                  {spot.images && spot.images.length > 0 ? (
                    <div className="grid grid-cols-3 gap-3 mb-6">
                      {spot.images.map((img, i) => (
                        <img key={i} src={img} alt="" className="aspect-video rounded-xl object-cover" />
                      ))}
                    </div>
                  ) : (
                    <div className="aspect-video bg-gradient-to-br from-secondary-100 to-secondary-200 rounded-xl mb-6 flex items-center justify-center">
                      <MapPin size={48} className="text-secondary-400" />
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="text-sm text-gray-500 mb-1">点位名称</div>
                    <div className="font-medium text-gray-900">{spot.name}</div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="text-sm text-gray-500 mb-1">所属区域</div>
                    <div className="font-medium text-gray-900">{spot.area}</div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="text-sm text-gray-500 mb-1">详细地址</div>
                    <div className="font-medium text-gray-900">{spot.address}</div>
                  </div>
                  <div className="p-4 bg-gray-50 rounded-xl">
                    <div className="text-sm text-gray-500 mb-1">容纳人数</div>
                    <div className="font-medium text-gray-900">{spot.capacity}人</div>
                  </div>
                </div>

                {spot.facilities && spot.facilities.length > 0 && (
                  <div className="mb-6">
                    <h5 className="font-medium text-gray-900 mb-3">设施配套</h5>
                    <div className="flex flex-wrap gap-2">
                      {spot.facilities.map(f => (
                        <span key={f} className="px-3 py-1.5 bg-green-50 text-green-600 text-sm rounded-full">
                          ✓ {f}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <h5 className="font-medium text-gray-900 mb-3">地图位置</h5>
                  <div className="relative aspect-video bg-gradient-to-br from-blue-50 to-green-50 rounded-xl overflow-hidden border border-gray-200">
                    <div className="absolute inset-0" style={{
                      backgroundImage: 'linear-gradient(rgba(0,0,0,0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.03) 1px, transparent 1px)',
                      backgroundSize: '40px 40px'
                    }} />
                    <div
                      className="absolute z-10"
                      style={{
                        left: `${spot.x}%`,
                        top: `${spot.y}%`,
                        transform: 'translate(-50%, -100%)'
                      }}
                    >
                      <div className="marker-pulse">
                        <div className={`w-10 h-10 ${getCategoryBgColor(spot.category)} rounded-full flex items-center justify-center shadow-lg`}>
                          <MapPin size={20} className="text-white" />
                        </div>
                      </div>
                    </div>
                    <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow">
                      <div className="text-xs text-gray-500">坐标位置</div>
                      <div className="text-sm font-medium text-gray-900">X: {spot.x}, Y: {spot.y}</div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showTipModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowTipModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg animate-slide-up" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-serif font-bold text-xl">打赏艺人</h3>
              <button
                onClick={() => setShowTipModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex items-center gap-3 p-4 bg-secondary-50 rounded-xl mb-6">
              <img src={artist.avatar} alt={artist.name} className="w-12 h-12 rounded-full object-cover" />
              <div className="flex-1">
                <div className="font-medium text-gray-900">{artist.name}</div>
                <div className="text-xs text-gray-500">{artist.type}</div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1 text-primary-600">
                  <Coins size={16} />
                  <span className="font-bold text-lg">{citizen.flowerCoinBalance}</span>
                </div>
                <div className="text-xs text-gray-400">花币余额</div>
              </div>
            </div>

            <div className="mb-6">
              <div className="text-sm font-medium text-gray-700 mb-3">选择花束</div>
              <div className="grid grid-cols-3 gap-3">
                {flowerBouquets.map(bouquet => (
                  <button
                    key={bouquet.id}
                    onClick={() => setSelectedFlower(bouquet)}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      selectedFlower.id === bouquet.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300 bg-white'
                    }`}
                  >
                    <div className="text-4xl mb-2">{bouquet.emoji}</div>
                    <div className="font-medium text-sm text-gray-900 mb-1">{bouquet.name}</div>
                    <div className={`text-sm font-bold bg-gradient-to-r ${bouquet.color} bg-clip-text text-transparent`}>
                      {bouquet.price} 花币
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="mb-6">
              <div className="text-sm font-medium text-gray-700 mb-2">留言（选填）</div>
              <textarea
                value={tipMessage}
                onChange={(e) => setTipMessage(e.target.value)}
                placeholder="说点什么鼓励一下艺人吧～"
                rows={3}
                maxLength={100}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none"
              />
              <div className="text-right text-xs text-gray-400 mt-1">{tipMessage.length}/100</div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowTipModal(false)}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium"
              >
                取消
              </button>
              <button
                onClick={handleTip}
                disabled={citizen.flowerCoinBalance < selectedFlower.price}
                className={`flex-1 py-3 rounded-xl font-medium transition-all ${
                  citizen.flowerCoinBalance >= selectedFlower.price
                    ? `bg-gradient-to-r ${selectedFlower.color} text-white hover:shadow-lg`
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {citizen.flowerCoinBalance < selectedFlower.price
                  ? '余额不足'
                  : `确认打赏 ${selectedFlower.price} 花币`
                }
              </button>
            </div>
          </div>
        </div>
      )}

      {showShareToast && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-gray-800 text-white px-6 py-3 rounded-xl shadow-lg animate-fade-in">
          链接已复制到剪贴板
        </div>
      )}
    </div>
  );
}
