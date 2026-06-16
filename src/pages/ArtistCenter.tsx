import { useState, useMemo, useRef } from 'react';
import {
  Calendar,
  FileText,
  User,
  Settings,
  Plus,
  Upload,
  Check,
  X,
  Heart,
  Star,
  Users,
  TrendingUp,
  Search,
  Filter,
  AlertTriangle,
  Clock,
  MapPin,
  Eye,
} from 'lucide-react';
import CalendarView from '../components/Artist/CalendarView';
import ApplicationForm from '../components/Artist/ApplicationForm';
import PortfolioManager from '../components/Artist/PortfolioManager';
import { useAppStore, getArtistById, getSpotById, getReviewsByArtistId } from '../store/useAppStore';
import { formatNumber, getCategoryText, getPerformanceStatusText } from '../utils/format';
import { wordCloudData } from '../data/reviews';
import type { PerformanceStatus } from '../types';

interface ApplicationFormProps {
  onSuccess?: () => void;
}

const DEFAULT_ARTIST_ID = 'artist-1';

const statusFilterOptions: { value: PerformanceStatus | 'all'; label: string }[] = [
  { value: 'all', label: '全部' },
  { value: 'pending', label: '待审核' },
  { value: 'approved', label: '已通过' },
  { value: 'rejected', label: '已驳回' },
  { value: 'ongoing', label: '进行中' },
  { value: 'completed', label: '已结束' },
];

const statusBadgeColors: Record<PerformanceStatus, string> = {
  pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
  approved: 'bg-green-100 text-green-700 border-green-200',
  rejected: 'bg-red-100 text-red-700 border-red-200',
  ongoing: 'bg-blue-100 text-blue-700 border-blue-200',
  completed: 'bg-gray-100 text-gray-700 border-gray-200',
};

export default function ArtistCenter() {
  const [activeTab, setActiveTab] = useState('profile');
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { userRole, artists, performances, reviews } = useAppStore();

  const currentArtist = userRole === 'artist' ? getArtistById(DEFAULT_ARTIST_ID) : null;
  const artistReviews = currentArtist ? getReviewsByArtistId(currentArtist.id) : [];

  const artistPerformances = useMemo(() => {
    if (!currentArtist) return [];
    return performances.filter((p) => p.artistId === currentArtist.id);
  }, [performances, currentArtist]);

  const [searchKeyword, setSearchKeyword] = useState('');
  const [statusFilter, setStatusFilter] = useState<PerformanceStatus | 'all'>('all');

  const filteredApplications = useMemo(() => {
    let result = [...artistPerformances];
    if (statusFilter !== 'all') {
      result = result.filter((p) => p.status === statusFilter);
    }
    if (searchKeyword.trim()) {
      const kw = searchKeyword.toLowerCase();
      result = result.filter((p) => {
        const spot = getSpotById(p.spotId);
        return (
          p.type.toLowerCase().includes(kw) ||
          p.date.includes(kw) ||
          spot?.name.toLowerCase().includes(kw) ||
          spot?.area.toLowerCase().includes(kw)
        );
      });
    }
    return result.sort((a, b) => b.date.localeCompare(a.date));
  }, [artistPerformances, statusFilter, searchKeyword]);

  const menuItems = [
    { id: 'profile', label: '个人主页', icon: User },
    { id: 'calendar', label: '排期日历', icon: Calendar },
    { id: 'applications', label: '申请记录', icon: FileText },
    { id: 'settings', label: '账号设置', icon: Settings },
  ];

  if (userRole !== 'artist') {
    return (
      <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <User size={36} className="text-gray-300" />
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">切换到艺人视角</h2>
          <p className="text-gray-500 mb-6">请在右上角切换角色为艺人以使用此功能</p>
        </div>
      </div>
    );
  }

  const reviewSummary = currentArtist?.reviewSummary || {
    avgRating: currentArtist?.rating || 0,
    totalReviews: currentArtist?.reviewCount || 0,
    ratingDistribution: [5, 12, 35, 89, 185],
    topTags: currentArtist?.tags || [],
  };

  const totalDistribution = reviewSummary.ratingDistribution.reduce((a, b) => a + b, 0);

  const statsCards = [
    {
      label: '粉丝数',
      value: formatNumber(currentArtist?.followers || 0),
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      bg: 'bg-blue-50',
      iconBg: 'bg-blue-500',
    },
    {
      label: '获赞数',
      value: formatNumber(currentArtist?.likes || 0),
      icon: Heart,
      color: 'from-pink-500 to-pink-600',
      bg: 'bg-pink-50',
      iconBg: 'bg-pink-500',
    },
    {
      label: '近30天演出',
      value: `${currentArtist?.last30DaysPerformances || 0} 场`,
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      bg: 'bg-green-50',
      iconBg: 'bg-green-500',
    },
    {
      label: '平均评分',
      value: reviewSummary.avgRating.toFixed(1),
      icon: Star,
      color: 'from-amber-500 to-amber-600',
      bg: 'bg-amber-50',
      iconBg: 'bg-amber-500',
    },
  ];

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex gap-6">
          <div className="w-56 flex-shrink-0">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
              {currentArtist && (
                <div className="text-center mb-6 pb-6 border-b border-gray-100">
                  <img
                    src={currentArtist.avatar}
                    alt={currentArtist.name}
                    className="w-20 h-20 mx-auto rounded-2xl object-cover mb-3 ring-4 ring-primary-100"
                  />
                  <h3 className="font-serif font-bold text-lg">{currentArtist.name}</h3>
                  <p className="text-sm text-gray-500">{currentArtist.type}</p>
                  <div className="flex items-center justify-center gap-4 mt-3 text-sm">
                    <div className="text-center">
                      <div className="font-semibold text-gray-900">{artistPerformances.length}</div>
                      <div className="text-xs text-gray-400">表演场次</div>
                    </div>
                    <div className="w-px h-8 bg-gray-200" />
                    <div className="text-center">
                      <div className="font-semibold text-gray-900">
                        {formatNumber(currentArtist.followers)}
                      </div>
                      <div className="text-xs text-gray-400">粉丝</div>
                    </div>
                  </div>
                </div>
              )}

              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        activeTab === item.id
                          ? 'bg-primary-50 text-primary-600 shadow-sm'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon size={18} />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            <button
              onClick={() => setShowApplyForm(true)}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary-500/30 transition-all"
            >
              <Plus size={18} />
              申请新点位
            </button>
          </div>

          <div className="flex-1 space-y-6">
            {activeTab === 'profile' && currentArtist && (
              <div className="space-y-6 animate-fade-in">
                <div className="flex items-center justify-between">
                  <h2 className="font-serif font-bold text-2xl">个人主页</h2>
                </div>

                <div className="grid grid-cols-4 gap-4">
                  {statsCards.map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div
                        key={stat.label}
                        className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div
                            className={`w-11 h-11 rounded-xl ${stat.iconBg} flex items-center justify-center shadow-sm`}
                          >
                            <Icon size={20} className="text-white" />
                          </div>
                        </div>
                        <div className="font-serif font-bold text-2xl text-gray-900">{stat.value}</div>
                        <div className="text-sm text-gray-500 mt-1">{stat.label}</div>
                      </div>
                    );
                  })}
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <div className="p-6 bg-gradient-to-r from-secondary-500 to-secondary-600">
                    <div className="flex items-start gap-6">
                      <img
                        src={currentArtist.avatar}
                        alt={currentArtist.name}
                        className="w-24 h-24 rounded-2xl object-cover ring-4 ring-white/20"
                      />
                      <div className="flex-1 text-white">
                        <h3 className="font-serif font-bold text-2xl mb-1">{currentArtist.name}</h3>
                        <p className="text-white/80 mb-2">{currentArtist.type}</p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {currentArtist.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-3 py-1 bg-white/15 text-white/90 text-sm rounded-full backdrop-blur-sm"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                        <p className="text-white/80 text-sm leading-relaxed">
                          {currentArtist.description}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-1 mb-1">
                          <Star size={18} className="text-yellow-300 fill-yellow-300" />
                          <span className="font-bold text-2xl text-white">{reviewSummary.avgRating.toFixed(1)}</span>
                        </div>
                        <p className="text-white/70 text-xs">{reviewSummary.totalReviews} 条评价</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-6">
                  <div className="col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h4 className="font-medium text-gray-900 mb-5 flex items-center gap-2">
                      <Star size={18} className="text-amber-500" />
                      评分分布
                    </h4>
                    <div className="space-y-3">
                      {[5, 4, 3, 2, 1].map((star, idx) => {
                        const count = reviewSummary.ratingDistribution[4 - idx] || 0;
                        const percent = totalDistribution > 0 ? (count / totalDistribution) * 100 : 0;
                        return (
                          <div key={star} className="flex items-center gap-3">
                            <div className="w-10 text-sm text-gray-600 flex items-center gap-0.5">
                              <span className="font-medium">{star}</span>
                              <Star size={12} className="text-amber-400 fill-amber-400" />
                            </div>
                            <div className="flex-1 h-2.5 bg-gray-100 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-gradient-to-r from-amber-400 to-amber-500 rounded-full transition-all duration-500"
                                style={{ width: `${percent}%` }}
                              />
                            </div>
                            <div className="w-10 text-right text-xs text-gray-500">{count}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div className="col-span-3 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <h4 className="font-medium text-gray-900 mb-5 flex items-center gap-2">
                      <Eye size={18} className="text-primary-500" />
                      高频评价标签
                    </h4>
                    <div className="flex flex-wrap gap-2.5">
                      {(wordCloudData || []).map((tag, idx) => {
                        const sizes = ['text-xs', 'text-sm', 'text-base', 'text-lg', 'text-xl'];
                        const sizeIdx = Math.min(Math.floor(tag.value / 25), sizes.length - 1);
                        const colors = [
                          'bg-primary-50 text-primary-600 border-primary-200',
                          'bg-secondary-50 text-secondary-600 border-secondary-200',
                          'bg-green-50 text-green-600 border-green-200',
                          'bg-purple-50 text-purple-600 border-purple-200',
                          'bg-pink-50 text-pink-600 border-pink-200',
                        ];
                        return (
                          <span
                            key={`${tag.text}-${idx}`}
                            className={`px-3.5 py-1.5 rounded-full border ${sizes[sizeIdx]} font-medium ${
                              colors[idx % colors.length]
                            } transition-all hover:scale-105 cursor-default`}
                          >
                            {tag.text}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-serif font-bold text-lg">作品集展示</h4>
                  </div>
                  <PortfolioManager artistId={currentArtist.id} />
                </div>

                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-5">
                    <h4 className="font-serif font-bold text-lg">历史申请记录</h4>
                    <span className="text-sm text-gray-500">共 {filteredApplications.length} 条记录</span>
                  </div>

                  <div className="flex gap-3 mb-5">
                    <div className="flex-1 relative">
                      <Search
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <input
                        type="text"
                        value={searchKeyword}
                        onChange={(e) => setSearchKeyword(e.target.value)}
                        placeholder="搜索日期、点位、表演类型..."
                        className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-sm"
                      />
                    </div>
                    <div className="relative">
                      <Filter
                        size={16}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                      />
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value as PerformanceStatus | 'all')}
                        className="pl-9 pr-8 py-2.5 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all text-sm appearance-none bg-white cursor-pointer"
                      >
                        {statusFilterOptions.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {filteredApplications.length === 0 ? (
                    <div className="text-center py-12">
                      <FileText size={48} className="mx-auto text-gray-200 mb-4" />
                      <p className="text-gray-500">暂无申请记录</p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredApplications.map((perf) => {
                        const spot = getSpotById(perf.spotId);
                        return (
                          <div
                            key={perf.id}
                            className="flex items-start gap-4 p-4 rounded-xl border border-gray-100 hover:bg-gray-50 transition-colors"
                          >
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-3 mb-2">
                                <h5 className="font-medium text-gray-900">{perf.type}</h5>
                                <span
                                  className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                                    statusBadgeColors[perf.status]
                                  }`}
                                >
                                  {getPerformanceStatusText(perf.status)}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-gray-500">
                                <span className="flex items-center gap-1">
                                  <Clock size={13} />
                                  {perf.date} {perf.startTime}-{perf.endTime}
                                </span>
                                <span className="flex items-center gap-1">
                                  <MapPin size={13} />
                                  {spot?.name || '-'}
                                  <span className="text-gray-400">· {spot?.area}</span>
                                </span>
                                <span>{getCategoryText(perf.category)}</span>
                              </div>
                              {perf.status === 'rejected' && perf.rejectReason && (
                                <div className="mt-3 flex items-start gap-2 p-3 bg-red-50 rounded-lg border border-red-100">
                                  <AlertTriangle
                                    size={14}
                                    className="text-red-500 mt-0.5 flex-shrink-0"
                                  />
                                  <div>
                                    <span className="text-xs font-medium text-red-700">驳回原因：</span>
                                    <span className="text-xs text-red-600">{perf.rejectReason}</span>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === 'calendar' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-serif font-bold text-xl">排期日历</h2>
                  <button
                    onClick={() => setShowApplyForm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
                  >
                    <Plus size={16} />
                    申请表演
                  </button>
                </div>
                <CalendarView artistId={currentArtist?.id} />
              </div>
            )}

            {activeTab === 'applications' && (
              <div>
                <h2 className="font-serif font-bold text-xl mb-6">申请记录</h2>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          日期
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          点位
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          类型
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          时段
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                          状态
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {artistPerformances.map((perf) => {
                        const spot = getSpotById(perf.spotId);
                        return (
                          <tr key={perf.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">{perf.date}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{spot?.name || '-'}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{perf.type}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">
                              {perf.startTime} - {perf.endTime}
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                  statusBadgeColors[perf.status]
                                }`}
                              >
                                {getPerformanceStatusText(perf.status)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <h2 className="font-serif font-bold text-xl mb-6">账号设置</h2>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">艺人名称</label>
                      <input
                        type="text"
                        defaultValue={currentArtist?.name}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">表演类型</label>
                      <input
                        type="text"
                        defaultValue={currentArtist?.type}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">个人简介</label>
                      <textarea
                        defaultValue={currentArtist?.description}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none"
                      />
                    </div>
                    <button className="w-full py-3 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors">
                      保存修改
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showApplyForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <ApplicationForm onSuccess={() => setShowApplyForm(false)} />
            <button
              onClick={() => setShowApplyForm(false)}
              className="mt-4 w-full py-3 text-gray-400 hover:text-gray-600 transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      )}

      {showUploadModal && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setShowUploadModal(false)}
        >
          <div
            className="bg-white rounded-2xl p-6 w-full max-w-md animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {uploadSuccess ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                  <Check size={32} className="text-green-500" />
                </div>
                <h3 className="font-serif font-bold text-xl mb-2">上传成功！</h3>
                <p className="text-gray-500 text-sm">视频已发布到您的个人主页</p>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="mt-6 w-full py-3 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
                >
                  完成
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-serif font-bold text-xl">上传表演视频</h3>
                  <button
                    onClick={() => setShowUploadModal(false)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">视频标题</label>
                    <input
                      type="text"
                      value={videoTitle}
                      onChange={(e) => setVideoTitle(e.target.value)}
                      placeholder="请输入视频标题"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">选择视频</label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className={`w-full py-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 transition-colors ${
                        videoFile
                          ? 'border-primary-400 bg-primary-50'
                          : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                      }`}
                    >
                      <Upload size={32} className={videoFile ? 'text-primary-500' : 'text-gray-400'} />
                      {videoFile ? (
                        <>
                          <span className="text-sm font-medium text-primary-600">{videoFile.name}</span>
                          <span className="text-xs text-gray-400">
                            {(videoFile.size / 1024 / 1024).toFixed(2)} MB
                          </span>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-gray-600">点击选择视频文件</span>
                          <span className="text-xs text-gray-400">支持 MP4、MOV、AVI 格式</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowUploadModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      if (videoTitle && videoFile) {
                        setUploadSuccess(true);
                      }
                    }}
                    disabled={!videoTitle || !videoFile}
                    className={`flex-1 py-2.5 rounded-xl font-medium transition-all ${
                      videoTitle && videoFile
                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg hover:shadow-primary-500/30'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    确认上传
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
