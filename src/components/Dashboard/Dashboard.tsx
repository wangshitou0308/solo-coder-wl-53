import { useState, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart as RechartsPieChart, Pie, Cell, Legend
} from 'recharts';
import {
  TrendingUp, TrendingDown, Users, MapPin, Star, Trophy,
  MessageSquare, Download, Image, FileText, BarChart3,
  Music, Theater, Palette, User, ChevronDown, ChevronUp,
  Filter, Calendar, Sparkles, AlertCircle, ArrowUpRight, ArrowDownRight,
  PieChart
} from 'lucide-react';
import { useAppStore, getArtistById, getSpotById } from '../../store/useAppStore';
import { areaStats, categoryStats, artistRankings, wordCloudData } from '../../data/reviews';
import { getCategoryText, getCategoryColor, getCategoryBgColor, formatNumber } from '../../utils/format';
import type { PerformanceCategory } from '../../types';

type DimensionType = 'area' | 'timeslot' | 'category' | 'artist';
type RankingTab = 'artists' | 'spots' | 'words';

const dimensions: { value: DimensionType; label: string; icon: typeof MapPin }[] = [
  { value: 'area', label: '区县', icon: MapPin },
  { value: 'timeslot', label: '时段', icon: Calendar },
  { value: 'category', label: '类型', icon: Music },
  { value: 'artist', label: '艺人', icon: User },
];

const categoryIcons: Record<PerformanceCategory, typeof Music> = {
  music: Music,
  performance: Theater,
  painting: Palette,
};

const trendDataCurrent = [
  { period: '第1周', 本月: 42, 上月: 35, 去年同期: 28 },
  { period: '第2周', 本月: 56, 上月: 48, 去年同期: 38 },
  { period: '第3周', 本月: 68, 上月: 52, 去年同期: 45 },
  { period: '第4周', 本月: 79, 上月: 61, 去年同期: 52 },
];

const timeSlotData = [
  { slot: '06-10', performances: 12, utilization: 32 },
  { slot: '10-14', performances: 28, utilization: 58 },
  { slot: '14-18', performances: 45, utilization: 78 },
  { slot: '18-22', performances: 52, utilization: 85 },
  { slot: '22-24', performances: 18, utilization: 42 },
];

const spotRankings = [
  { rank: 1, spotId: 'spot-1', spotName: '人民广场中央', area: '黄浦区', utilization: 92, performances: 28 },
  { rank: 2, spotId: 'spot-2', spotName: '外滩观景台', area: '黄浦区', utilization: 88, performances: 25 },
  { rank: 3, spotId: 'spot-7', spotName: '新天地南里', area: '黄浦区', utilization: 85, performances: 22 },
  { rank: 4, spotId: 'spot-3', spotName: '静安寺广场', area: '静安区', utilization: 78, performances: 20 },
  { rank: 5, spotId: 'spot-9', spotName: '五角场广场', area: '杨浦区', utilization: 75, performances: 18 },
  { rank: 6, spotId: 'spot-6', spotName: '陆家嘴中心绿地', area: '浦东新区', utilization: 68, performances: 16 },
];

const artistTrendMap: Record<string, number> = {
  'artist-5': 12,
  'artist-1': 8,
  'artist-8': 15,
  'artist-3': -3,
  'artist-2': 5,
  'artist-6': -2,
  'artist-4': 7,
  'artist-7': -1,
};

const wordColors = [
  'text-primary-500', 'text-music', 'text-yellow-500',
  'text-painting', 'text-secondary-500', 'text-pink-500',
  'text-purple-500', 'text-orange-500', 'text-teal-500', 'text-indigo-500'
];

export default function Dashboard() {
  const { performances, artists, spots } = useAppStore();
  const [dimension, setDimension] = useState<DimensionType>('area');
  const [rankingTab, setRankingTab] = useState<RankingTab>('artists');
  const [showExportMenu, setShowExportMenu] = useState(false);
  const [exportToast, setExportToast] = useState<string | null>(null);

  const totalPerformances = useMemo(() => performances.filter(p => p.status !== 'rejected').length, [performances]);
  const activeArtists = useMemo(() => {
    const activeIds = new Set(performances.filter(p => p.status !== 'rejected').map(p => p.artistId));
    return activeIds.size;
  }, [performances]);
  const avgRating = useMemo(() => {
    const approvedPerfs = performances.filter(p => p.status !== 'rejected');
    if (approvedPerfs.length === 0) return 0;
    const total = approvedPerfs.reduce((sum, p) => sum + (getArtistById(p.artistId)?.rating || 0), 0);
    return (total / approvedPerfs.length).toFixed(1);
  }, [performances]);
  const avgUtilization = useMemo(() => Math.round(areaStats.reduce((sum, a) => sum + a.utilization, 0) / areaStats.length), []);

  const weekOnWeek = useMemo(() => ({
    performances: 12.5,
    artists: 8.3,
    rating: 2.1,
    utilization: 5.6,
  }), []);

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 80) return 'from-green-400 to-emerald-600';
    if (utilization >= 60) return 'from-yellow-400 to-orange-500';
    if (utilization >= 40) return 'from-orange-400 to-red-500';
    return 'from-gray-300 to-gray-400';
  };

  const getTrendIcon = (value: number) => {
    if (value >= 0) return <ArrowUpRight size={14} className="text-green-500" />;
    return <ArrowDownRight size={14} className="text-red-500" />;
  };

  const getTrendColor = (value: number) => {
    if (value >= 0) return 'text-green-600 bg-green-50';
    return 'text-red-600 bg-red-50';
  };

  const handleExportCSV = () => {
    setShowExportMenu(false);
    try {
      const dateRange = `${new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]} ~ ${new Date().toISOString().split('T')[0]}`;
      const headers = ['统计维度', '数值', '占比/评分', '环比变化'];
      const rows: (string | number)[][] = [];

      rows.push(['表演场次总数', totalPerformances, '-', `+${weekOnWeek.performances}%`]);
      rows.push(['活跃艺人数量', activeArtists, '-', `+${weekOnWeek.artists}%`]);
      rows.push(['平均评分', avgRating, '-', `+${weekOnWeek.rating}%`]);
      rows.push(['平均点位利用率', `${avgUtilization}%`, '-', `+${weekOnWeek.utilization}%`]);
      rows.push([]);
      rows.push(['--- 区域统计 ---']);
      areaStats.forEach(a => {
        rows.push([a.name, a.performances, `${a.utilization}%`, '']);
      });
      rows.push([]);
      rows.push(['--- 类型分布 ---']);
      categoryStats.forEach(c => {
        rows.push([c.name, `${c.value}%`, c.color, '']);
      });
      rows.push([]);
      rows.push(['--- 热门艺人 TOP5 ---']);
      artistRankings.slice(0, 5).forEach(a => {
        rows.push([`No.${a.rank} ${a.artistName}`, `${a.performances}场`, a.rating, '']);
      });
      rows.push([]);
      rows.push(['--- 热门点位 TOP5 ---']);
      spotRankings.slice(0, 5).forEach(s => {
        rows.push([`No.${s.rank} ${s.spotName}`, `${s.performances}场`, `${s.utilization}%`, '']);
      });

      const csvContent = [
        `数据看板导出报告,生成时间:${new Date().toLocaleString('zh-CN')},统计周期:${dateRange}`,
        headers.join(','),
        ...rows.map(r => r.join(','))
      ].join('\n');

      const BOM = '\uFEFF';
      const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `数据看板_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setExportToast('CSV 报表下载成功！');
      setTimeout(() => setExportToast(null), 3000);
    } catch (e) {
      setExportToast('导出失败，请重试');
      setTimeout(() => setExportToast(null), 3000);
    }
  };

  const handleExportImage = () => {
    setShowExportMenu(false);
    setExportToast('⚠️ PNG 导出功能开发中，您可以使用浏览器截图（Ctrl+Shift+A）');
    setTimeout(() => setExportToast(null), 4000);
  };

  const dimensionData = useMemo(() => {
    switch (dimension) {
      case 'area':
        return areaStats.map(a => ({ name: a.name, value: a.utilization, performances: a.performances }));
      case 'timeslot':
        return timeSlotData.map(t => ({ name: t.slot, value: t.utilization, performances: t.performances }));
      case 'category':
        return categoryStats.map(c => ({ name: c.name, value: c.value, performances: Math.round(c.value * 5) }));
      case 'artist':
        return artistRankings.slice(0, 6).map(a => ({ name: a.artistName, value: Math.round(a.rating * 20), performances: a.performances }));
    }
  }, [dimension]);

  return (
    <div className="max-w-7xl mx-auto p-6 relative">
      {exportToast && (
        <div className="fixed top-20 right-6 z-50 animate-fade-in">
          <div className="bg-gray-900 text-white px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-sm">
            <Sparkles size={16} className="text-yellow-400" />
            {exportToast}
          </div>
        </div>
      )}

      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-serif font-bold text-2xl text-gray-900 mb-2 flex items-center gap-2">
            <BarChart3 size={24} className="text-primary-500" />
            数据看板
          </h1>
          <p className="text-gray-500 text-sm">实时监控城市街头艺术生态数据 · 最后更新 {new Date().toLocaleString('zh-CN').slice(5, 16)}</p>
        </div>

        <div className="relative">
          <button
            onClick={() => setShowExportMenu(!showExportMenu)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-gray-200 hover:border-primary-300 hover:bg-primary-50/30 transition-all shadow-sm text-sm font-medium text-gray-700"
          >
            <Download size={16} className="text-primary-500" />
            导出报表
            <ChevronDown size={14} className={`transition-transform ${showExportMenu ? 'rotate-180' : ''}`} />
          </button>
          {showExportMenu && (
            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-100 overflow-hidden z-40 animate-fade-in">
              <button
                onClick={handleExportCSV}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-green-50 flex items-center justify-center">
                  <FileText size={16} className="text-green-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">CSV 表格导出</div>
                  <div className="text-xs text-gray-400">Excel / WPS 可打开</div>
                </div>
              </button>
              <div className="h-px bg-gray-100" />
              <button
                onClick={handleExportImage}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left"
              >
                <div className="w-9 h-9 rounded-lg bg-blue-50 flex items-center justify-center">
                  <Image size={16} className="text-blue-600" />
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">PNG 图片导出</div>
                  <div className="text-xs text-gray-400">保存为高清图片</div>
                </div>
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<MapPin size={20} className="text-primary-500" />}
          title="表演场次"
          value={formatNumber(totalPerformances)}
          unit="场"
          trend={weekOnWeek.performances}
          subtitle="本月累计"
          gradient="from-primary-50 to-orange-50"
        />
        <StatCard
          icon={<Users size={20} className="text-music" />}
          title="活跃艺人"
          value={formatNumber(activeArtists)}
          unit="人"
          trend={weekOnWeek.artists}
          subtitle={`总艺人 ${artists.length} 人`}
          gradient="from-teal-50 to-cyan-50"
        />
        <StatCard
          icon={<Star size={20} className="text-yellow-500 fill-yellow-400/30" />}
          title="平均评分"
          value={String(avgRating)}
          unit="/5.0"
          trend={weekOnWeek.rating}
          subtitle="市民满意度"
          gradient="from-yellow-50 to-amber-50"
        />
        <StatCard
          icon={<TrendingUp size={20} className="text-green-500" />}
          title="点位利用率"
          value={String(avgUtilization)}
          unit="%"
          trend={weekOnWeek.utilization}
          subtitle={`总点位 ${spots.length} 个`}
          gradient="from-green-50 to-emerald-50"
        />
      </div>

      <div className="mb-6 flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 bg-white rounded-xl p-1 border border-gray-100 shadow-sm">
          <div className="px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium text-gray-500">
            <Filter size={13} />
            统计维度
          </div>
          {dimensions.map(dim => {
            const Icon = dim.icon;
            const isActive = dimension === dim.value;
            return (
              <button
                key={dim.value}
                onClick={() => setDimension(dim.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive ? 'bg-gradient-to-r from-primary-500 to-orange-500 text-white shadow-md' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon size={13} />
                {dim.label}
              </button>
            );
          })}
        </div>
        <div className="text-xs text-gray-400 flex items-center gap-1">
          <AlertCircle size={12} />
          当前维度：{dimensions.find(d => d.value === dimension)?.label}维度分析
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-serif font-bold text-lg text-gray-900 flex items-center gap-2">
                <TrendingUp size={18} className="text-primary-500" />
                表演趋势对比
              </h3>
              <p className="text-xs text-gray-400 mt-1">本月 vs 上月 vs 去年同期</p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-primary-500" />本月</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-blue-400" />上月</span>
              <span className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full bg-gray-300" />去年同期</span>
            </div>
          </div>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendDataCurrent} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                <defs>
                  <linearGradient id="colorCurrent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6B35" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#FF6B35" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="period" stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', fontSize: '12px' }}
                  cursor={{ stroke: '#FF6B35', strokeWidth: 1, strokeDasharray: '4 4' }}
                />
                <Line type="monotone" dataKey="本月" stroke="#FF6B35" strokeWidth={3} dot={{ fill: '#FF6B35', r: 4, strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6, stroke: '#FF6B35', strokeWidth: 2, fill: '#fff' }} />
                <Line type="monotone" dataKey="上月" stroke="#60A5FA" strokeWidth={2} strokeDasharray="5 5" dot={{ fill: '#60A5FA', r: 3 }} activeDot={{ r: 5 }} />
                <Line type="monotone" dataKey="去年同期" stroke="#D1D5DB" strokeWidth={2} strokeDasharray="3 3" dot={{ fill: '#D1D5DB', r: 3 }} activeDot={{ r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="mb-6">
            <h3 className="font-serif font-bold text-lg text-gray-900 flex items-center gap-2">
              <PieChart size={18} className="text-secondary-500" />
              表演类型分布
            </h3>
            <p className="text-xs text-gray-400 mt-1">按类型占比统计</p>
          </div>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsPieChart>
                <defs>
                  {categoryStats.map((_, i) => (
                    <filter key={i} id={`shadow-${i}`}>
                      <feDropShadow dx="0" dy="2" stdDeviation="3" floodOpacity="0.2" />
                    </filter>
                  ))}
                </defs>
                <Pie
                  data={categoryStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {categoryStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} filter={`url(#shadow-${index})`} stroke="#fff" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', fontSize: '12px' }} />
              </RechartsPieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {categoryStats.map((item, idx) => {
              const catKey = item.name === '音乐类' ? 'music' : item.name === '行为艺术类' ? 'performance' : 'painting' as PerformanceCategory;
              const CatIcon = categoryIcons[catKey];
              return (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ backgroundColor: item.color + '20' }}>
                      {CatIcon && <CatIcon size={12} style={{ color: item.color }} />}
                    </span>
                    <span className="text-gray-600 text-xs">{item.name}</span>
                  </div>
                  <span className="font-bold text-gray-900 text-sm">{item.value}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="font-serif font-bold text-lg text-gray-900 flex items-center gap-2">
                <MapPin size={18} className="text-green-500" />
                区域点位利用率
              </h3>
              <p className="text-xs text-gray-400 mt-1">各区县点位使用情况</p>
            </div>
          </div>
          <div className="space-y-4">
            {areaStats.map((area, idx) => (
              <div key={area.name} className="group">
                <div className="flex items-center justify-between mb-1.5">
                  <div className="flex items-center gap-2">
                    <span className={`w-6 h-6 rounded-md flex items-center justify-center text-[10px] font-bold ${
                      idx === 0 ? 'bg-yellow-100 text-yellow-700' :
                      idx === 1 ? 'bg-gray-100 text-gray-600' :
                      idx === 2 ? 'bg-orange-100 text-orange-700' : 'bg-gray-50 text-gray-500'
                    }`}>
                      {idx + 1}
                    </span>
                    <span className="text-sm font-medium text-gray-700">{area.name}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-gray-400">{area.performances} 场</span>
                    <span className="text-sm font-bold text-gray-900 w-12 text-right">{area.utilization}%</span>
                  </div>
                </div>
                <div className="h-3.5 bg-gray-100 rounded-full overflow-hidden relative">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${getUtilizationColor(area.utilization)} transition-all duration-1000 relative`}
                    style={{ width: `${area.utilization}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <div className="mb-6">
            <h3 className="font-serif font-bold text-lg text-gray-900 flex items-center gap-2">
              <Calendar size={18} className="text-purple-500" />
              时段分布
            </h3>
            <p className="text-xs text-gray-400 mt-1">各时段表演场次</p>
          </div>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={timeSlotData} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="slot" stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#9CA3AF" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  cursor={{ fill: '#FF6B35', fillOpacity: 0.08 }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 8px 30px rgba(0,0,0,0.12)', fontSize: '12px' }}
                  formatter={(value: number, name: string) => [
                    `${value}${name === 'utilization' ? '%' : ' 场'}`,
                    name === 'utilization' ? '利用率' : '场次'
                  ]}
                />
                <Bar dataKey="performances" radius={[8, 8, 0, 0]} fill="url(#barGradient)" />
                <defs>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#1A3A5C" />
                    <stop offset="100%" stopColor="#437791" />
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-50">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-400">高峰时段</span>
              <span className="font-semibold text-secondary-600">18:00 - 22:00</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="px-6 pt-6 pb-4 border-b border-gray-50">
          <div className="flex items-center justify-between">
            <h3 className="font-serif font-bold text-lg text-gray-900 flex items-center gap-2">
              <Trophy size={20} className="text-yellow-500" />
              排行榜
            </h3>
            <div className="flex items-center gap-1 bg-gray-50 p-1 rounded-xl">
              <RankTabButton active={rankingTab === 'artists'} onClick={() => setRankingTab('artists')} icon={User} label="热门艺人" />
              <RankTabButton active={rankingTab === 'spots'} onClick={() => setRankingTab('spots')} icon={MapPin} label="热门点位" />
              <RankTabButton active={rankingTab === 'words'} onClick={() => setRankingTab('words')} icon={MessageSquare} label="热词云" />
            </div>
          </div>
        </div>

        <div className="p-6">
          {rankingTab === 'artists' && (
            <div className="space-y-3">
              {artistRankings.map((artist) => {
                const trend = artistTrendMap[artist.artistId] || 0;
                const artistData = getArtistById(artist.artistId);
                return (
                  <div key={artist.rank} className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-gray-50 transition-colors group">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ${
                        artist.rank === 1
                          ? 'bg-gradient-to-br from-yellow-300 to-yellow-500 text-yellow-900'
                          : artist.rank === 2
                          ? 'bg-gradient-to-br from-gray-200 to-gray-400 text-gray-700'
                          : artist.rank === 3
                          ? 'bg-gradient-to-br from-orange-300 to-orange-500 text-orange-900'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {artist.rank === 1 ? '🥇' : artist.rank === 2 ? '🥈' : artist.rank === 3 ? '🥉' : artist.rank}
                    </div>
                    <img
                      src={artistData?.avatar}
                      alt={artist.artistName}
                      className="w-12 h-12 rounded-xl object-cover border-2 border-white shadow-sm"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-gray-900">{artist.artistName}</span>
                        <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-medium ${getCategoryColor(artistData?.category || 'music').replace('text-', 'bg-').replace('600', '100 text-') + (artistData?.category === 'performance' ? 'yellow-700' : '600')}`}>
                          {artistData?.type}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                        <span className="flex items-center gap-1">
                          <MapPin size={10} /> {artist.performances} 场表演
                        </span>
                        <span className="flex items-center gap-1">
                          <Star size={10} className="text-yellow-400 fill-yellow-400" /> {artist.rating} 分
                        </span>
                      </div>
                    </div>
                    <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-xs ${getTrendColor(trend)}`}>
                      {getTrendIcon(trend)}
                      {Math.abs(trend)}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {rankingTab === 'spots' && (
            <div className="space-y-3">
              {spotRankings.map((spot) => {
                const spotData = getSpotById(spot.spotId);
                const CatIcon = spotData ? categoryIcons[spotData.category] : null;
                return (
                  <div key={spot.rank} className="flex items-center gap-4 p-3.5 rounded-xl hover:bg-gray-50 transition-colors">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-sm ${
                        spot.rank === 1
                          ? 'bg-gradient-to-br from-yellow-300 to-yellow-500 text-yellow-900'
                          : spot.rank === 2
                          ? 'bg-gradient-to-br from-gray-200 to-gray-400 text-gray-700'
                          : spot.rank === 3
                          ? 'bg-gradient-to-br from-orange-300 to-orange-500 text-orange-900'
                          : 'bg-gray-100 text-gray-500'
                      }`}
                    >
                      {spot.rank}
                    </div>
                    <div className={`w-11 h-11 rounded-xl ${getCategoryBgColor(spotData?.category || 'music')} flex items-center justify-center shadow-sm`}>
                      {CatIcon && <CatIcon size={18} className="text-white" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-gray-900">{spot.spotName}</div>
                      <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500">
                        <MapPin size={10} /> {spot.area}
                        <span className="text-gray-300">·</span>
                        <span>{spot.performances} 场表演</span>
                      </div>
                    </div>
                    <div className="w-36">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] text-gray-400">利用率</span>
                        <span className="text-xs font-bold text-gray-900">{spot.utilization}%</span>
                      </div>
                      <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full bg-gradient-to-r ${getUtilizationColor(spot.utilization)}`}
                          style={{ width: `${spot.utilization}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {rankingTab === 'words' && (
            <div className="py-8">
              <div className="flex flex-wrap items-center justify-center gap-4 max-h-80 px-4">
                {wordCloudData.map((word, index) => {
                  const size = Math.max(14, Math.min(52, word.value * 0.42));
                  const colorClass = wordColors[index % wordColors.length];
                  const weight = word.value > 90 ? 'font-black' : word.value > 70 ? 'font-bold' : word.value > 45 ? 'font-semibold' : 'font-medium';
                  const opacity = Math.max(0.7, word.value / 130);
                  return (
                    <span
                      key={word.text}
                      className={`${colorClass} ${weight} cursor-default transition-all duration-300 hover:scale-125 hover:-translate-y-1 select-none`}
                      style={{
                        fontSize: `${size}px`,
                        opacity,
                        lineHeight: 1.4,
                        textShadow: '0 2px 10px rgba(0,0,0,0.08)'
                      }}
                    >
                      {word.text}
                    </span>
                  );
                })}
              </div>
              <div className="flex items-center justify-center gap-6 mt-8 pt-6 border-t border-gray-50">
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="w-3 h-3 rounded bg-primary-500" />
                  <span>高频热词</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="w-3 h-3 rounded bg-music" />
                  <span>中频词汇</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-gray-400">
                  <span className="w-3 h-3 rounded bg-gray-300" />
                  <span>普通词汇</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  icon, title, value, unit, trend, subtitle, gradient
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
  unit: string;
  trend: number;
  subtitle: string;
  gradient: string;
}) {
  const trendPositive = trend >= 0;
  return (
    <div className={`relative bg-gradient-to-br ${gradient} rounded-2xl p-5 shadow-sm border border-white overflow-hidden group hover:shadow-md transition-all hover:-translate-y-0.5`}>
      <div className="absolute top-0 right-0 w-32 h-32 bg-white/40 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl pointer-events-none" />
      <div className="relative">
        <div className="flex items-start justify-between mb-4">
          <div className="w-11 h-11 rounded-xl bg-white shadow-sm flex items-center justify-center">
            {icon}
          </div>
          <div className={`flex items-center gap-1 px-2.5 py-1 rounded-lg font-bold text-xs ${
            trendPositive ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
          }`}>
            {trendPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(trend)}%
          </div>
        </div>
        <div className="mb-1">
          <span className="text-3xl font-black text-gray-900 tracking-tight">{value}</span>
          <span className="text-sm font-semibold text-gray-500 ml-1">{unit}</span>
        </div>
        <div className="text-sm font-medium text-gray-600">{title}</div>
        <div className="text-[11px] text-gray-400 mt-1 flex items-center gap-1">
          {trendPositive ? <ArrowUpRight size={10} className="text-green-500" /> : <ArrowDownRight size={10} className="text-red-500" />}
          周环比 {trendPositive ? '↑' : '↓'} {subtitle}
        </div>
      </div>
    </div>
  );
}

function RankTabButton({
  active, onClick, icon: Icon, label
}: {
  active: boolean;
  onClick: () => void;
  icon: typeof User;
  label: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all ${
        active
          ? 'bg-white text-gray-900 shadow-sm'
          : 'text-gray-500 hover:text-gray-700'
      }`}
    >
      <Icon size={13} />
      {label}
    </button>
  );
}
