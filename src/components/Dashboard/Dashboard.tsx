import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { TrendingUp, Users, MapPin, Star, Trophy, MessageSquare } from 'lucide-react';
import { areaStats, categoryStats, artistRankings, wordCloudData } from '../../data/reviews';

const monthlyData = [
  { month: '1月', performances: 120 },
  { month: '2月', performances: 98 },
  { month: '3月', performances: 156 },
  { month: '4月', performances: 178 },
  { month: '5月', performances: 203 },
  { month: '6月', performances: 245 },
];

export default function Dashboard() {
  const totalPerformances = areaStats.reduce((sum, a) => sum + a.performances, 0);
  const avgUtilization = Math.round(areaStats.reduce((sum, a) => sum + a.utilization, 0) / areaStats.length);

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 80) return 'from-green-400 to-green-600';
    if (utilization >= 60) return 'from-yellow-400 to-orange-500';
    if (utilization >= 40) return 'from-orange-400 to-red-500';
    return 'from-gray-300 to-gray-400';
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="font-serif font-bold text-2xl text-gray-900 mb-2">数据看板</h1>
        <p className="text-gray-500">实时监控城市街头艺术生态数据</p>
      </div>

      <div className="grid grid-cols-4 gap-4 mb-8">
        <StatCard
          icon={<MapPin className="text-primary-500" />}
          title="表演场次"
          value={totalPerformances.toString()}
          trend="+12.5%"
          trendUp={true}
          subtitle="本月累计"
        />
        <StatCard
          icon={<Users className="text-music" />}
          title="活跃艺人"
          value="86"
          trend="+8.3%"
          trendUp={true}
          subtitle="本月新增 12 人"
        />
        <StatCard
          icon={<Star className="text-yellow-500" />}
          title="平均评分"
          value="4.7"
          trend="+0.2"
          trendUp={true}
          subtitle="市民满意度"
        />
        <StatCard
          icon={<TrendingUp className="text-green-500" />}
          title="点位利用率"
          value={`${avgUtilization}%`}
          trend="+5.6%"
          trendUp={true}
          subtitle="较上月提升"
        />
      </div>

      <div className="grid grid-cols-3 gap-6 mb-8">
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-serif font-bold text-lg mb-6">区域点位利用率</h3>
          <div className="space-y-4">
            {areaStats.map((area) => (
              <div key={area.name}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">{area.name}</span>
                  <span className="text-sm text-gray-500">{area.utilization}%</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full bg-gradient-to-r ${getUtilizationColor(area.utilization)} transition-all duration-1000`}
                    style={{ width: `${area.utilization}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <h4 className="text-sm font-medium text-gray-700 mb-4">点位热力分布</h4>
            <div className="relative h-48 bg-gradient-to-br from-blue-50 to-green-50 rounded-xl overflow-hidden">
              <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 60">
                <defs>
                  <radialGradient id="heat1" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FF6B35" stopOpacity="0.8" />
                    <stop offset="100%" stopColor="#FF6B35" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heat2" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#FFD93D" stopOpacity="0.7" />
                    <stop offset="100%" stopColor="#FFD93D" stopOpacity="0" />
                  </radialGradient>
                  <radialGradient id="heat3" cx="50%" cy="50%" r="50%">
                    <stop offset="0%" stopColor="#2EC4B6" stopOpacity="0.6" />
                    <stop offset="100%" stopColor="#2EC4B6" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <circle cx="45" cy="35" r="25" fill="url(#heat1)" />
                <circle cx="70" cy="25" r="18" fill="url(#heat2)" />
                <circle cx="25" cy="50" r="15" fill="url(#heat3)" />
                <circle cx="60" cy="50" r="12" fill="url(#heat2)" />
              </svg>
              <div className="absolute bottom-3 left-3 text-xs text-gray-500">
                <span className="inline-block w-3 h-3 rounded-full bg-primary-500 mr-1 align-middle" />
                高热度
                <span className="inline-block w-3 h-3 rounded-full bg-yellow-400 ml-3 mr-1 align-middle" />
                中热度
                <span className="inline-block w-3 h-3 rounded-full bg-music ml-3 mr-1 align-middle" />
                低热度
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-serif font-bold text-lg mb-6">表演类型分布</h3>
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={categoryStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {categoryStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2 mt-4">
            {categoryStats.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-gray-600">{item.name}</span>
                </div>
                <span className="font-medium text-gray-900">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-serif font-bold text-lg mb-6">月度表演趋势</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} />
                <YAxis stroke="#9CA3AF" fontSize={12} />
                <Tooltip />
                <Line
                  type="monotone"
                  dataKey="performances"
                  stroke="#FF6B35"
                  strokeWidth={3}
                  dot={{ fill: '#FF6B35', strokeWidth: 2, r: 4 }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
          <h3 className="font-serif font-bold text-lg mb-6">
            <Trophy size={20} className="inline mr-2 text-yellow-500" />
            艺人排行榜
          </h3>
          <div className="space-y-3">
            {artistRankings.slice(0, 5).map((artist) => (
              <div key={artist.rank} className="flex items-center gap-3">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                    artist.rank === 1
                      ? 'bg-yellow-400 text-yellow-900'
                      : artist.rank === 2
                      ? 'bg-gray-300 text-gray-700'
                      : artist.rank === 3
                      ? 'bg-orange-400 text-orange-900'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {artist.rank}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-sm">{artist.artistName}</div>
                  <div className="text-xs text-gray-400">{artist.performances} 场表演</div>
                </div>
                <div className="flex items-center gap-1">
                  <Star size={12} className="text-yellow-400 fill-yellow-400" />
                  <span className="text-sm font-medium">{artist.rating}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-serif font-bold text-lg mb-6">
          <MessageSquare size={20} className="inline mr-2 text-primary-500" />
          评价热词云
        </h3>
        <div className="flex flex-wrap items-center justify-center gap-4 py-8">
          {wordCloudData.map((word, index) => {
            const size = Math.max(14, Math.min(48, word.value * 0.4));
            const colors = ['text-primary-500', 'text-music', 'text-yellow-500', 'text-painting', 'text-secondary-500', 'text-pink-500'];
            const colorClass = colors[index % colors.length];
            const weights = ['font-normal', 'font-medium', 'font-semibold', 'font-bold'];
            const weightClass = weights[Math.min(Math.floor(word.value / 30), 3)];
            return (
              <span
                key={word.text}
                className={`${colorClass} ${weightClass} cursor-default hover:scale-110 transition-transform`}
                style={{ fontSize: `${size}px` }}
              >
                {word.text}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, title, value, trend, trendUp, subtitle }: {
  icon: React.ReactNode;
  title: string;
  value: string;
  trend: string;
  trendUp: boolean;
  subtitle: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 card-hover">
      <div className="flex items-start justify-between mb-3">
        <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center">
          {icon}
        </div>
        <span className={`text-sm font-medium ${trendUp ? 'text-green-500' : 'text-red-500'}`}>
          {trend}
        </span>
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-sm text-gray-500">{title}</div>
      <div className="text-xs text-gray-400 mt-1">{subtitle}</div>
    </div>
  );
}
