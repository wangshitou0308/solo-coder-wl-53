import { useState, useMemo } from 'react';
import {
  ClipboardCheck, MapPin, Users, History, FileText, Search, Filter, Calendar,
  Clock, Check, X, ChevronDown, ChevronUp, Send, LayoutDashboard, User, Map,
  ChevronRight, AlertCircle, CheckCircle, XCircle, FilterX
} from 'lucide-react';
import { useAppStore, getArtistById, getSpotById } from '../../store/useAppStore';
import { getCategoryBgColor, getCategoryText, getPerformanceStatusText, formatNumber } from '../../utils/format';
import type { Performance, PerformanceStatus, PerformanceCategory, OperationLog, ApprovalRecord } from '../../types';
import SpotManager from './SpotManager';
import ArtistManager from './ArtistManager';

type TabKey = 'approval' | 'spots' | 'artists' | 'history' | 'logs';

const TABS: { key: TabKey; label: string; icon: React.ReactNode }[] = [
  { key: 'approval', label: '审批台', icon: <ClipboardCheck size={18} /> },
  { key: 'spots', label: '点位管理', icon: <MapPin size={18} /> },
  { key: 'artists', label: '艺人管理', icon: <Users size={18} /> },
  { key: 'history', label: '审批历史', icon: <History size={18} /> },
  { key: 'logs', label: '操作日志', icon: <FileText size={18} /> },
];

export default function AdminPanel() {
  const [activeTab, setActiveTab] = useState<TabKey>('approval');

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="font-serif font-bold text-2xl text-gray-900 mb-2">
            管理后台
          </h1>
          <p className="text-gray-500">审核表演申请，管理城市街头艺术生态</p>
        </div>

        <div className="flex gap-6">
          <aside className="w-56 flex-shrink-0">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden sticky top-6">
              <nav className="p-3 space-y-1">
                {TABS.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      activeTab === tab.key
                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-md shadow-primary-500/30'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    {tab.icon}
                    <span>{tab.label}</span>
                    {activeTab === tab.key && <ChevronRight size={14} className="ml-auto" />}
                  </button>
                ))}
              </nav>
            </div>
          </aside>

          <main className="flex-1 min-w-0">
            {activeTab === 'approval' && <ApprovalDesk />}
            {activeTab === 'spots' && <SpotManager />}
            {activeTab === 'artists' && <ArtistManager />}
            {activeTab === 'history' && <ApprovalHistory />}
            {activeTab === 'logs' && <OperationLogs />}
          </main>
        </div>
      </div>
    </div>
  );
}

function ApprovalDesk() {
  const {
    performances,
    approvalRecords,
    selectedPerformanceIds,
    toggleSelectedPerformance,
    clearSelectedPerformances,
    approvePerformance,
    rejectPerformance,
    batchApprovePerformances,
    batchRejectPerformances,
  } = useAppStore();

  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState<PerformanceStatus | 'all'>('all');
  const [filterCategory, setFilterCategory] = useState<PerformanceCategory | 'all'>('all');
  const [dateRange, setDateRange] = useState<{ start: string; end: string }>({ start: '', end: '' });
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [showBatchReject, setShowBatchReject] = useState(false);
  const [batchRejectReason, setBatchRejectReason] = useState('');
  const [showSingleReject, setShowSingleReject] = useState<string | null>(null);
  const [singleRejectReason, setSingleRejectReason] = useState('');

  const pendingCount = performances.filter((p) => p.status === 'pending').length;
  const approvedThisMonth = performances.filter((p) => {
    if (p.status !== 'approved') return false;
    const now = new Date();
    const perfMonth = new Date(p.date).getMonth();
    return perfMonth === now.getMonth();
  }).length;
  const ongoingCount = performances.filter((p) => p.status === 'ongoing').length;
  const rejectedCount = performances.filter((p) => p.status === 'rejected').length;

  const filteredPerformances = useMemo(() => {
    return performances.filter((perf) => {
      if (searchKeyword.trim()) {
        const keyword = searchKeyword.toLowerCase();
        const artist = getArtistById(perf.artistId);
        const spot = getSpotById(perf.spotId);
        const match =
          perf.type.toLowerCase().includes(keyword) ||
          perf.description.toLowerCase().includes(keyword) ||
          artist?.name.toLowerCase().includes(keyword) ||
          artist?.type.toLowerCase().includes(keyword) ||
          spot?.name.toLowerCase().includes(keyword) ||
          spot?.area.toLowerCase().includes(keyword);
        if (!match) return false;
      }
      if (filterStatus !== 'all' && perf.status !== filterStatus) return false;
      if (filterCategory !== 'all' && perf.category !== filterCategory) return false;
      if (dateRange.start && perf.date < dateRange.start) return false;
      if (dateRange.end && perf.date > dateRange.end) return false;
      return true;
    });
  }, [performances, searchKeyword, filterStatus, filterCategory, dateRange]);

  const pendingPerformances = filteredPerformances.filter((p) => p.status === 'pending');
  const allSelected = pendingPerformances.length > 0 && pendingPerformances.every((p) => selectedPerformanceIds.includes(p.id));

  const toggleSelectAll = () => {
    if (allSelected) {
      clearSelectedPerformances();
    } else {
      pendingPerformances.forEach((p) => {
        if (!selectedPerformanceIds.includes(p.id)) toggleSelectedPerformance(p.id);
      });
    }
  };

  const handleBatchApprove = () => {
    if (selectedPerformanceIds.length > 0) {
      batchApprovePerformances(selectedPerformanceIds);
    }
  };

  const handleBatchReject = () => {
    if (selectedPerformanceIds.length > 0 && batchRejectReason.trim()) {
      batchRejectPerformances(selectedPerformanceIds, batchRejectReason);
      setShowBatchReject(false);
      setBatchRejectReason('');
    }
  };

  const handleSingleReject = () => {
    if (showSingleReject && singleRejectReason.trim()) {
      rejectPerformance(showSingleReject, singleRejectReason);
      setShowSingleReject(null);
      setSingleRejectReason('');
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-4 gap-4">
        <StatCard title="待审核" value={pendingCount} color="yellow" icon={<Clock size={20} />} />
        <StatCard title="本月通过" value={approvedThisMonth} color="green" icon={<Check size={20} />} />
        <StatCard title="进行中" value={ongoingCount} color="blue" icon={<Map size={20} />} />
        <StatCard title="已驳回" value={rejectedCount} color="red" icon={<X size={20} />} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索艺人、点位、表演类型..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <div className="relative">
            <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as PerformanceStatus | 'all')}
              className="pl-9 pr-8 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer"
            >
              <option value="all">全部状态</option>
              <option value="pending">待审核</option>
              <option value="approved">已通过</option>
              <option value="rejected">已驳回</option>
              <option value="ongoing">进行中</option>
              <option value="completed">已结束</option>
            </select>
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

          <div className="flex items-center gap-2">
            <Calendar size={16} className="text-gray-400" />
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
              className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400"
            />
            <span className="text-gray-400 text-sm">至</span>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
              className="px-3 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400"
            />
          </div>
        </div>
      </div>

      {selectedPerformanceIds.length > 0 && (
        <div className="bg-primary-50 border border-primary-200 rounded-2xl p-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
              <Check size={16} className="text-primary-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-primary-800">
                已选择 <span className="font-bold">{selectedPerformanceIds.length}</span> 条待审核申请
              </p>
              <p className="text-xs text-primary-600">可执行批量操作</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleBatchApprove}
              className="flex items-center gap-1.5 px-4 py-2 bg-green-500 text-white rounded-xl text-sm font-medium hover:bg-green-600 transition-colors shadow-sm"
            >
              <Check size={16} />
              批量通过
            </button>
            <button
              onClick={() => setShowBatchReject(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-red-500 text-white rounded-xl text-sm font-medium hover:bg-red-600 transition-colors shadow-sm"
            >
              <X size={16} />
              批量驳回
            </button>
            <button
              onClick={clearSelectedPerformances}
              className="px-4 py-2 bg-white text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition-colors border border-gray-200"
            >
              取消选择
            </button>
          </div>
        </div>
      )}

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 divide-y divide-gray-100">
        {pendingPerformances.length > 0 && (
          <div className="px-6 py-3 border-b border-gray-100 bg-gray-50 flex items-center justify-between">
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-400 cursor-pointer"
              />
              <span className="text-sm font-medium text-gray-700">
                全选待审核 ({pendingPerformances.length})
              </span>
            </label>
          </div>
        )}

        <div className="divide-y divide-gray-50">
          {filteredPerformances.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <LayoutDashboard size={28} className="text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-600 mb-1">暂无申请数据</h3>
              <p className="text-sm text-gray-400">尝试调整筛选条件</p>
            </div>
          ) : (
            filteredPerformances.map((perf) => (
              <PerformanceCard
              key={perf.id}
              perf={perf}
              isExpanded={expandedId === perf.id}
              isSelected={selectedPerformanceIds.includes(perf.id)}
              onToggleExpand={() => setExpandedId(expandedId === perf.id ? null : perf.id)}
              onToggleSelect={() => toggleSelectedPerformance(perf.id)}
              onApprove={() => approvePerformance(perf.id)}
              onReject={() => {
                setShowSingleReject(perf.id);
                setSingleRejectReason('');
              }}
            />
          ))
          )}
        </div>
      </div>

      {showBatchReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowBatchReject(false)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">批量驳回申请</h3>
            </div>
            <div className="p-6">
              <p className="text-sm text-gray-600 mb-4">
                将驳回 <span className="font-medium text-red-600">{selectedPerformanceIds.length}</span> 条申请，请填写驳回原因：
              </p>
              <textarea
                value={batchRejectReason}
                onChange={(e) => setBatchRejectReason(e.target.value)}
                placeholder="请输入驳回原因..."
                rows={4}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 resize-none"
              />
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setShowBatchReject(false)}
                className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleBatchReject}
                disabled={!batchRejectReason.trim()}
                className="px-5 py-2.5 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
              >
                确认驳回
              </button>
            </div>
          </div>
        </div>
      )}

      {showSingleReject && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setShowSingleReject(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-slide-up">
            <div className="px-6 py-4 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-900">驳回申请</h3>
            </div>
            <div className="p-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">驳回原因</label>
              <textarea
                value={singleRejectReason}
                onChange={(e) => setSingleRejectReason(e.target.value)}
                placeholder="请输入驳回原因..."
                rows={4}
                className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 resize-none"
              />
            </div>
            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={() => setShowSingleReject(null)}
                className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSingleReject}
                disabled={!singleRejectReason.trim()}
                className="px-5 py-2.5 bg-red-500 text-white rounded-xl font-medium hover:bg-red-600 transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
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

function PerformanceCard({
  perf,
  isExpanded,
  isSelected,
  onToggleExpand,
  onToggleSelect,
  onApprove,
  onReject,
}: {
  perf: Performance;
  isExpanded: boolean;
  isSelected: boolean;
  onToggleExpand: () => void;
  onToggleSelect: () => void;
  onApprove: () => void;
  onReject: () => void;
}) {
  const artist = getArtistById(perf.artistId);
  const spot = getSpotById(perf.spotId);

  return (
    <div className={`p-5 hover:bg-gray-50/50 transition-colors`}>
      <div className="flex items-start gap-4">
        {perf.status === 'pending' && (
          <div className="pt-1">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelect}
              className="w-4 h-4 rounded border-gray-300 text-primary-500 focus:ring-primary-400 cursor-pointer"
            />
          </div>
        )}

        <div className={`w-12 h-12 rounded-xl ${getCategoryBgColor(perf.category)} flex items-center justify-center flex-shrink-0`}>
          <span className="text-white text-sm font-bold">
            {getCategoryText(perf.category).charAt(0)}
          </span>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-3 flex-wrap">
            <h4 className="font-semibold text-gray-900">{perf.type}</h4>
            <StatusBadge status={perf.status} />
            <span
              className={`tag ${
                perf.category === 'music'
                  ? 'tag-music'
                  : perf.category === 'performance'
                  ? 'tag-performance'
                  : 'tag-painting'
              }`}
            >
              {getCategoryText(perf.category)}
            </span>
          </div>

          <div className="flex items-center gap-4 mt-2 text-sm text-gray-500 flex-wrap">
            <span className="flex items-center gap-1">
              <User size={14} />
              {artist?.name}
            </span>
            <span className="flex items-center gap-1">
              <MapPin size={14} />
              {spot?.name}
            </span>
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {perf.date}
            </span>
            <span className="flex items-center gap-1">
              <Clock size={14} />
              {perf.startTime} - {perf.endTime}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {perf.status === 'pending' ? (
            <>
              <button
                onClick={onApprove}
                className="flex items-center gap-1.5 px-4 py-2 bg-green-500 text-white rounded-xl text-sm font-medium hover:bg-green-600 transition-colors shadow-sm"
              >
                <Check size={16} />
                通过
              </button>
              <button
                onClick={onReject}
                className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 rounded-xl text-sm font-medium hover:bg-red-100 transition-colors border border-red-100"
              >
                <X size={16} />
                驳回
              </button>
            </>
          ) : null}
          <button
            onClick={onToggleExpand}
            className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
          >
            {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="mt-4 ml-16">
          <div className="bg-gray-50 rounded-xl p-4 space-y-4">
            <div>
              <p className="text-xs font-medium text-gray-500 mb-1">表演描述</p>
              <p className="text-sm text-gray-700">{perf.description}</p>
            </div>

            {perf.equipment.length > 0 && (
              <div>
                <p className="text-xs font-medium text-gray-500 mb-2">所需设备</p>
                <div className="flex flex-wrap gap-2">
                  {perf.equipment.map((eq) => (
                    <span
                      key={eq}
                      className="px-2.5 py-1 bg-white border border-gray-200 rounded-lg text-xs text-gray-600"
                    >
                      {eq}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-4 pt-2">
              <div className="bg-white rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">点赞数</p>
                <p className="text-lg font-bold text-gray-900">{formatNumber(perf.likes)}</p>
              </div>
              <div className="bg-white rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">浏览量</p>
                <p className="text-lg font-bold text-gray-900">{formatNumber(perf.views || 0)}</p>
              </div>
              <div className="bg-white rounded-lg p-3">
                <p className="text-xs text-gray-500 mb-1">热度</p>
                <p className="text-lg font-bold text-gray-900">{formatNumber(perf.heat || 0)}</p>
              </div>
            </div>

            {perf.status === 'rejected' && perf.rejectReason && (
              <div className="bg-red-50 border border-red-100 rounded-lg p-3">
                <p className="text-xs font-medium text-red-600 mb-1">驳回原因</p>
                <p className="text-sm text-red-700">{perf.rejectReason}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: PerformanceStatus }) {
  const styles: Record<PerformanceStatus, { cls: string; icon: React.ReactNode }> = {
    pending: {
      cls: 'bg-yellow-100 text-yellow-700',
      icon: <AlertCircle size={12} />,
    },
    approved: {
      cls: 'bg-green-100 text-green-700',
      icon: <CheckCircle size={12} />,
    },
    rejected: {
      cls: 'bg-red-100 text-red-700',
      icon: <XCircle size={12} />,
    },
    ongoing: {
      cls: 'bg-blue-100 text-blue-700',
      icon: <Clock size={12} />,
    },
    completed: {
      cls: 'bg-gray-100 text-gray-600',
      icon: <Check size={12} />,
    },
  };

  const { cls, icon } = styles[status];
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium ${cls}`}>
      {icon}
      {getPerformanceStatusText(status)}
    </span>
  );
}

function StatCard({
  title,
  value,
  color,
  icon,
}: {
  title: string;
  value: number;
  color: string;
  icon: React.ReactNode;
}) {
  const colorClasses: Record<string, { bg: string; text: string; bgLight: string }> = {
    yellow: { bg: 'bg-yellow-500', text: 'text-yellow-600', bgLight: 'bg-yellow-50' },
    green: { bg: 'bg-green-500', text: 'text-green-600', bgLight: 'bg-green-50' },
    blue: { bg: 'bg-blue-500', text: 'text-blue-600', bgLight: 'bg-blue-50' },
    red: { bg: 'bg-red-500', text: 'text-red-600', bgLight: 'bg-red-50' },
  };
  const c = colorClasses[color];

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${c.bgLight} ${c.text}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

function ApprovalHistory() {
  const { approvalRecords, performances } = useAppStore();

  const getPerfById = (id: string) => performances.find((p) => p.id === id);

  const sortedRecords = [...approvalRecords].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt)
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">审批历史</h2>
        <p className="text-sm text-gray-500 mt-1">按审批时间倒序排列所有审批操作记录</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  审批时间
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  表演申请
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  审批动作
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  审批人
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  原因
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {sortedRecords.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="text-center py-16">
                      <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                        <History size={28} className="text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-600 mb-1">暂无审批记录</h3>
                      <p className="text-sm text-gray-400">审批操作将显示在这里</p>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedRecords.map((record) => {
                  const perf = getPerfById(record.performanceId);
                  const artist = perf ? getArtistById(perf.artistId) : null;
                  const spot = perf ? getSpotById(perf.spotId) : null;
                  return (
                    <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <Clock size={14} className="text-gray-400" />
                          <span className="text-sm text-gray-600">{record.createdAt}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-medium text-gray-900">
                            {perf?.type || '-'}
                          </p>
                          <p className="text-xs text-gray-500 mt-0.5">
                            {artist?.name} @ {spot?.name}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <ActionBadge action={record.action} />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center">
                            <User size={14} className="text-primary-600" />
                          </div>
                          <span className="text-sm text-gray-700">{record.approverName}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        {record.reason ? (
                          <span className="text-sm text-gray-600 max-w-xs truncate block">
                            {record.reason}
                          </span>
                        ) : (
                          <span className="text-sm text-gray-400">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ActionBadge({ action }: { action: 'approve' | 'reject' }) {
  if (action === 'approve') {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
      <Check size={12} />
      通过
    </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-red-100 text-red-700">
      <X size={12} />
      驳回
    </span>
  );
}

function OperationLogs() {
  const { operationLogs } = useAppStore();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterAction, setFilterAction] = useState('all');
  const [filterTarget, setFilterTarget] = useState('all');

  const filteredLogs = useMemo(() => {
    return operationLogs.filter((log) => {
      if (searchKeyword.trim()) {
        const keyword = searchKeyword.toLowerCase();
        if (
          !log.action.toLowerCase().includes(keyword) &&
          !log.targetName?.toLowerCase().includes(keyword) &&
          !log.operatorName.toLowerCase().includes(keyword) &&
          !log.detail?.toLowerCase().includes(keyword)
        ) {
          return false;
        }
      }
      if (filterAction !== 'all' && !log.action.includes(filterAction)) return false;
      if (filterTarget !== 'all' && log.targetType !== filterTarget) return false;
      return true;
    });
  }, [operationLogs, searchKeyword, filterAction, filterTarget]);

  const targetTypes = Array.from(new Set(operationLogs.map((l) => l.targetType)));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-900">操作日志</h2>
        <p className="text-sm text-gray-500 mt-1">全量操作记录（点位/艺人/审批操作）</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索操作、操作人、目标名称..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>

          <select
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer pr-8"
          >
            <option value="all">全部动作</option>
            <option value="通过">通过操作</option>
            <option value="驳回">驳回操作</option>
            <option value="新增">新增操作</option>
            <option value="编辑">编辑操作</option>
            <option value="停用">停用操作</option>
            <option value="启用">启用操作</option>
            <option value="加入">黑名单</option>
            <option value="移出">移出黑名单</option>
          </select>

          <select
            value={filterTarget}
            onChange={(e) => setFilterTarget(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer pr-8"
          >
            <option value="all">全部目标</option>
            {targetTypes.map((type) => (
              <option key={type} value={type}>
                {type === 'performance' ? '表演申请' : type === 'spot' ? '点位' : type === 'artist' ? '艺人' : type}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  时间
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  操作人
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  动作
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  目标
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  详情
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={5}>
                    <div className="text-center py-16">
                      <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                        <FileText size={28} className="text-gray-400" />
                      </div>
                      <h3 className="text-lg font-medium text-gray-600 mb-1">暂无操作日志</h3>
                      <p className="text-sm text-gray-400">操作记录将显示在这里</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <LogRow key={log.id} log={log} />
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function LogRow({ log }: { log: OperationLog }) {
  const getTargetTypeLabel = (type: string) => {
    const map: Record<string, string> = {
      performance: '表演申请',
      spot: '点位',
      artist: '艺人',
    };
    return map[type] || type;
  };

  const getTargetIcon = (type: string) => {
    if (type === 'performance') return <Send size={14} />;
    if (type === 'spot') return <MapPin size={14} />;
    if (type === 'artist') return <Users size={14} />;
    return <FileText size={14} />;
  };

  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-gray-400" />
          <span className="text-sm text-gray-600">{log.createdAt}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-primary-100 rounded-full flex items-center justify-center">
            <User size={14} className="text-primary-600" />
          </div>
          <span className="text-sm font-medium text-gray-700">{log.operatorName}</span>
        </div>
      </td>
      <td className="px-6 py-4">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-700">
          {log.action}
        </span>
      </td>
      <td className="px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="text-gray-400">{getTargetIcon(log.targetType)}</span>
          <div>
            <p className="text-sm font-medium text-gray-900">{log.targetName || log.targetId}</p>
            <p className="text-xs text-gray-500">{getTargetTypeLabel(log.targetType)}</p>
          </div>
        </div>
      </td>
      <td className="px-6 py-4">
        {log.detail ? (
          <span className="text-sm text-gray-600 max-w-xs truncate block">
            {log.detail}
          </span>
        ) : (
          <span className="text-sm text-gray-400">-</span>
        )}
      </td>
    </tr>
  );
}
