import { useState } from 'react';
import { Search, Star, Ban, Shield, Check, X, User, Users, Eye, Crown, AlertCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { getCategoryBgColor, getCategoryText, formatNumber } from '../../utils/format';
import type { Artist, PerformanceCategory } from '../../types';

export default function ArtistManager() {
  const {
    artists,
    setArtistBlacklist,
    setArtistRecommended,
    approveArtistCertification,
    rejectArtistCertification,
  } = useAppStore();

  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterCategory, setFilterCategory] = useState<PerformanceCategory | 'all'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterRecommended, setFilterRecommended] = useState<'all' | 'yes' | 'no'>('all');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectArtistId, setRejectArtistId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const filteredArtists = artists.filter((artist) => {
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      if (
        !artist.name.toLowerCase().includes(keyword) &&
        !artist.type.toLowerCase().includes(keyword) &&
        !artist.tags.some((t) => t.toLowerCase().includes(keyword))
      ) {
        return false;
      }
    }
    if (filterCategory !== 'all' && artist.category !== filterCategory) return false;
    if (filterStatus !== 'all') {
      if (filterStatus === 'certified' && artist.certificationStatus !== 'approved') return false;
      if (filterStatus === 'pending' && artist.certificationStatus !== 'pending') return false;
      if (filterStatus === 'rejected' && artist.certificationStatus !== 'rejected') return false;
      if (filterStatus === 'blacklisted' && !artist.isBlacklisted) return false;
    }
    if (filterRecommended === 'yes' && !artist.isRecommended) return false;
    if (filterRecommended === 'no' && artist.isRecommended) return false;
    return true;
  });

  const pendingCertCount = artists.filter((a) => a.certificationStatus === 'pending').length;

  const openRejectModal = (artistId: string) => {
    setRejectArtistId(artistId);
    setRejectReason('');
    setShowRejectModal(true);
  };

  const handleReject = () => {
    if (rejectArtistId) {
      rejectArtistCertification(rejectArtistId, rejectReason);
    }
    setShowRejectModal(false);
    setRejectArtistId(null);
    setRejectReason('');
  };

  const getCertBadge = (status?: string) => {
    const styles: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      approved: 'bg-green-100 text-green-700 border-green-200',
      rejected: 'bg-red-100 text-red-700 border-red-200',
      none: 'bg-gray-100 text-gray-500 border-gray-200',
    };
    const labels: Record<string, string> = {
      pending: '认证待审',
      approved: '已认证',
      rejected: '认证驳回',
      none: '未认证',
    };
    const icons: Record<string, React.ReactNode> = {
      pending: <AlertCircle size={12} />,
      approved: <Shield size={12} />,
      rejected: <X size={12} />,
      none: null,
    };
    const s = status || 'none';
    return (
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${styles[s]}`}
      >
        {icons[s]}
        {labels[s]}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">艺人管理</h2>
          <p className="text-sm text-gray-500 mt-1">
            管理平台艺人账号、认证审核与推荐设置
            {pendingCertCount > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-yellow-100 text-yellow-700 rounded-full text-xs font-medium">
                {pendingCertCount} 个待审核
              </span>
            )}
          </p>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索艺人名称、类型、标签..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value as PerformanceCategory | 'all')}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer pr-8"
          >
            <option value="all">全部类型</option>
            <option value="music">音乐类</option>
            <option value="performance">行为艺术类</option>
            <option value="painting">绘画类</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer pr-8"
          >
            <option value="all">全部状态</option>
            <option value="certified">已认证</option>
            <option value="pending">认证待审</option>
            <option value="rejected">认证驳回</option>
            <option value="blacklisted">黑名单</option>
          </select>
          <select
            value={filterRecommended}
            onChange={(e) => setFilterRecommended(e.target.value as 'all' | 'yes' | 'no')}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer pr-8"
          >
            <option value="all">推荐状态</option>
            <option value="yes">已推荐</option>
            <option value="no">未推荐</option>
          </select>
        </div>
      </div>

      {pendingCertCount > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-yellow-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
              <AlertCircle size={18} className="text-yellow-600" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-yellow-800">有 {pendingCertCount} 个认证申请待审核</h4>
              <p className="text-sm text-yellow-600 mt-1">请及时处理以下艺人的认证申请</p>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  艺人信息
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  类型
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  粉丝数
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  认证状态
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  标签
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredArtists.map((artist) => (
                <ArtistRow
                  key={artist.id}
                  artist={artist}
                  onBlacklist={setArtistBlacklist}
                  onRecommend={setArtistRecommended}
                  onApproveCert={approveArtistCertification}
                  onRejectCert={openRejectModal}
                />
              ))}
            </tbody>
          </table>
        </div>

        {filteredArtists.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <User size={28} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 mb-1">暂无艺人数据</h3>
            <p className="text-sm text-gray-400">尝试调整筛选条件</p>
          </div>
        )}
      </div>

      {showRejectModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowRejectModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">驳回认证申请</h3>
              <button
                onClick={() => setShowRejectModal(false)}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            <div className="p-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">驳回原因</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="请输入驳回原因..."
                rows={4}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 resize-none"
              />
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setShowRejectModal(false)}
                className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleReject}
                className="px-5 py-2.5 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors shadow-sm"
              >
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ArtistRow({
  artist,
  onBlacklist,
  onRecommend,
  onApproveCert,
  onRejectCert,
}: {
  artist: Artist;
  onBlacklist: (id: string, blacklisted: boolean) => void;
  onRecommend: (id: string, recommended: boolean) => void;
  onApproveCert: (id: string) => void;
  onRejectCert: (id: string) => void;
}) {
  const certStatus = artist.certificationStatus || 'none';

  return (
    <tr className={`hover:bg-gray-50 transition-colors ${artist.isBlacklisted ? 'bg-red-50/50' : ''}`}>
      <td className="px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <img
              src={artist.avatar}
              alt={artist.name}
              className={`w-11 h-11 rounded-full object-cover ${artist.isBlacklisted ? 'grayscale' : ''}`}
            />
            {artist.isRecommended && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-yellow-400 rounded-full flex items-center justify-center border-2 border-white shadow-sm">
                <Crown size={10} className="text-white" />
              </div>
            )}
            {artist.isBlacklisted && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-full">
                <Ban size={16} className="text-red-400" />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <p className={`font-medium ${artist.isBlacklisted ? 'text-gray-400' : 'text-gray-900'}`}>
                {artist.name}
              </p>
              <div className="flex items-center gap-0.5 text-yellow-500">
                <Star size={12} fill="currentColor" />
                <span className="text-xs font-medium">{artist.rating}</span>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-0.5">{artist.type}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        <span
          className={`tag ${
            artist.category === 'music'
              ? 'tag-music'
              : artist.category === 'performance'
              ? 'tag-performance'
              : 'tag-painting'
          }`}
        >
          {getCategoryText(artist.category)}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-1.5 text-sm text-gray-600">
          <Users size={14} className="text-gray-400" />
          {formatNumber(artist.followers)}
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex flex-col gap-1.5">
          {certStatus === 'pending' ? (
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-700 border border-yellow-200">
                <AlertCircle size={12} />
                认证待审
              </span>
              <div className="flex gap-1">
                <button
                  onClick={() => onApproveCert(artist.id)}
                  className="p-1.5 bg-green-100 text-green-600 rounded-lg hover:bg-green-200 transition-colors"
                  title="通过认证"
                >
                  <Check size={14} />
                </button>
                <button
                  onClick={() => onRejectCert(artist.id)}
                  className="p-1.5 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                  title="驳回"
                >
                  <X size={14} />
                </button>
              </div>
            </div>
          ) : (
            <>
              <CertBadge status={certStatus} />
              {artist.isBlacklisted && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700 border border-red-200 w-fit">
                  <Ban size={12} />
                  黑名单
                </span>
              )}
            </>
          )}
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex flex-wrap gap-1 max-w-[200px]">
          {artist.tags.slice(0, 3).map((tag) => (
            <span key={tag} className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded text-xs">
              {tag}
            </span>
          ))}
          {artist.tags.length > 3 && (
            <span className="px-2 py-0.5 bg-gray-100 text-gray-500 rounded text-xs">
              +{artist.tags.length - 3}
            </span>
          )}
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-1.5">
          <button
            className="p-2 text-gray-500 hover:text-secondary-500 hover:bg-secondary-50 rounded-lg transition-colors"
            title="查看详情"
          >
            <Eye size={16} />
          </button>
          <button
            onClick={() => onRecommend(artist.id, !artist.isRecommended)}
            className={`p-2 rounded-lg transition-colors ${
              artist.isRecommended
                ? 'text-yellow-500 bg-yellow-50'
                : 'text-gray-500 hover:text-yellow-500 hover:bg-yellow-50'
            }`}
            title={artist.isRecommended ? '取消推荐' : '推荐艺人'}
          >
            <Star size={16} fill={artist.isRecommended ? 'currentColor' : 'none'} />
          </button>
          <button
            onClick={() => onBlacklist(artist.id, !artist.isBlacklisted)}
            className={`p-2 rounded-lg transition-colors ${
              artist.isBlacklisted
                ? 'text-green-600 bg-green-50'
                : 'text-gray-500 hover:text-red-500 hover:bg-red-50'
            }`}
            title={artist.isBlacklisted ? '移出黑名单' : '加入黑名单'}
          >
            {artist.isBlacklisted ? <Check size={16} /> : <Ban size={16} />}
          </button>
        </div>
      </td>
    </tr>
  );
}

function CertBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    approved: 'bg-green-100 text-green-700 border-green-200',
    rejected: 'bg-red-100 text-red-700 border-red-200',
    none: 'bg-gray-100 text-gray-500 border-gray-200',
  };
  const labels: Record<string, string> = {
    approved: '已认证',
    rejected: '认证驳回',
    none: '未认证',
  };
  const icons: Record<string, React.ReactNode> = {
    approved: <Shield size={12} />,
    rejected: <X size={12} />,
    none: null,
  };
  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border w-fit ${styles[status]}`}
    >
      {icons[status]}
      {labels[status]}
    </span>
  );
}
