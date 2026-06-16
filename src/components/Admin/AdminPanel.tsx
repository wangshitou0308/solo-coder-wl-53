import { useState } from 'react';
import { Check, X, Clock, User, MapPin, Calendar, Filter, Search } from 'lucide-react';
import { useAppStore, getArtistById, getSpotById } from '../../store/useAppStore';
import { getCategoryBgColor, getCategoryText } from '../../utils/format';
import type { PerformanceStatus } from '../../types';

export default function AdminPanel() {
  const { performances, approvePerformance, rejectPerformance } = useAppStore();
  const [activeTab, setActiveTab] = useState<'pending' | 'all'>('pending');
  const [filterCategory, setFilterCategory] = useState<string>('all');

  const pendingPerformances = performances.filter((p) => p.status === 'pending');
  const displayPerformances = activeTab === 'pending' 
    ? pendingPerformances 
    : performances;

  const filteredPerformances = filterCategory === 'all'
    ? displayPerformances
    : displayPerformances.filter(p => p.category === filterCategory);

  const statusBadge = (status: PerformanceStatus) => {
    const styles: Record<PerformanceStatus, string> = {
      pending: 'bg-yellow-100 text-yellow-700',
      approved: 'bg-green-100 text-green-700',
      rejected: 'bg-red-100 text-red-700',
      ongoing: 'bg-blue-100 text-blue-700',
      completed: 'bg-gray-100 text-gray-700',
    };
    const labels: Record<PerformanceStatus, string> = {
      pending: '待审核',
      approved: '已通过',
      rejected: '已驳回',
      ongoing: '进行中',
      completed: '已结束',
    };
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="font-serif font-bold text-2xl text-gray-900 mb-2">管理后台</h1>
        <p className="text-gray-500">审核表演申请，管理城市街头艺术生态</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <AdminStatCard title="待审核" value={pendingPerformances.length} color="yellow" icon={<Clock />} />
        <AdminStatCard title="本月通过" value={performances.filter(p => p.status === 'approved').length} color="green" icon={<Check />} />
        <AdminStatCard title="进行中" value={performances.filter(p => p.status === 'ongoing').length} color="blue" icon={<MapPin />} />
        <AdminStatCard title="已驳回" value={performances.filter(p => p.status === 'rejected').length} color="red" icon={<X />} />
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div className="flex gap-2">
            <button
              onClick={() => setActiveTab('pending')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'pending'
                  ? 'bg-primary-50 text-primary-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              待审核 ({pendingPerformances.length})
            </button>
            <button
              onClick={() => setActiveTab('all')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeTab === 'all'
                  ? 'bg-primary-50 text-primary-600'
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              全部申请
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="搜索艺人或点位..."
                className="pl-9 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 w-56"
              />
            </div>
            <div className="relative">
              <Filter size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="pl-9 pr-8 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer"
              >
                <option value="all">全部类型</option>
                <option value="music">音乐类</option>
                <option value="performance">行为艺术类</option>
                <option value="painting">绘画类</option>
              </select>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {filteredPerformances.map((perf) => {
            const artist = getArtistById(perf.artistId);
            const spot = getSpotById(perf.spotId);

            return (
              <div key={perf.id} className="p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-4">
                  <div className={`w-12 h-12 rounded-xl ${getCategoryBgColor(perf.category)} flex items-center justify-center`}>
                    <span className="text-white text-sm font-medium">
                      {getCategoryText(perf.category).charAt(0)}
                    </span>
                  </div>

                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-medium text-gray-900">{perf.type}</h4>
                      {statusBadge(perf.status)}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500">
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
                        {perf.date} {perf.startTime}-{perf.endTime}
                      </span>
                    </div>
                  </div>

                  {perf.status === 'pending' ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => approvePerformance(perf.id)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600 transition-colors"
                      >
                        <Check size={16} />
                        通过
                      </button>
                      <button
                        onClick={() => rejectPerformance(perf.id)}
                        className="flex items-center gap-1.5 px-4 py-2 bg-red-50 text-red-600 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors"
                      >
                        <X size={16} />
                        驳回
                      </button>
                    </div>
                  ) : (
                    <button className="px-4 py-2 text-sm text-gray-500 hover:text-gray-700">
                      查看详情
                    </button>
                  )}
                </div>

                {perf.status === 'pending' && (
                  <div className="mt-3 ml-16 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">{perf.description}</p>
                    {perf.equipment.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        <span className="text-xs text-gray-500">所需设备：</span>
                        {perf.equipment.map((eq) => (
                          <span key={eq} className="text-xs bg-white px-2 py-0.5 rounded border border-gray-200 text-gray-600">
                            {eq}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {filteredPerformances.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <Check size={28} className="text-green-500" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 mb-1">暂无待审核申请</h3>
            <p className="text-sm text-gray-400">所有申请都已处理完毕</p>
          </div>
        )}
      </div>
    </div>
  );
}

function AdminStatCard({ title, value, color, icon }: {
  title: string;
  value: number;
  color: string;
  icon: React.ReactNode;
}) {
  const colorClasses: Record<string, string> = {
    yellow: 'bg-yellow-50 text-yellow-600',
    green: 'bg-green-50 text-green-600',
    blue: 'bg-blue-50 text-blue-600',
    red: 'bg-red-50 text-red-600',
  };

  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500 mb-1">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${colorClasses[color]}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}
