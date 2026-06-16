import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import MapView from '../components/Map/MapView';
import FilterPanel from '../components/Map/FilterPanel';
import PerformanceCard from '../components/Performance/PerformanceCard';
import { useAppStore, getFilteredPerformances } from '../store/useAppStore';
import { spots } from '../data/spots';
import { Filter, Sparkles, TrendingUp, Music, Users } from 'lucide-react';

export default function Home() {
  const navigate = useNavigate();
  const [showFilter, setShowFilter] = useState(false);
  const state = useAppStore();
  const filteredPerformances = getFilteredPerformances(state);

  const filteredSpots = spots.filter((spot) => {
    if (state.selectedCategory !== 'all' && spot.category !== state.selectedCategory) return false;
    if (state.selectedArea !== 'all' && spot.area !== state.selectedArea) return false;
    return true;
  });

  const ongoingCount = filteredPerformances.filter((p) => p.status === 'ongoing').length;
  const featuredPerformances = filteredPerformances.filter((p) => p.status === 'ongoing' || p.status === 'approved').slice(0, 4);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="relative h-[calc(100vh-64px)]">
        <MapView spots={filteredSpots} />

        <button
          onClick={() => setShowFilter(!showFilter)}
          className="absolute left-4 top-4 z-20 flex items-center gap-2 px-4 py-2.5 bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow"
        >
          <Filter size={18} />
          <span className="text-sm font-medium">筛选</span>
          {(state.selectedCategory !== 'all' || state.selectedArea !== 'all') && (
            <span className="w-5 h-5 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">
              {(state.selectedCategory !== 'all' ? 1 : 0) + (state.selectedArea !== 'all' ? 1 : 0)}
            </span>
          )}
        </button>

        {showFilter && (
          <div className="absolute left-4 top-16 z-20 animate-slide-up">
            <FilterPanel onClose={() => setShowFilter(false)} />
          </div>
        )}

        <div className="absolute left-4 bottom-4 z-20 flex gap-3">
          <div className="bg-white/90 backdrop-blur-sm rounded-xl px-4 py-3 shadow-lg">
            <div className="flex items-center gap-2 text-sm">
              <Sparkles size={16} className="text-primary-500" />
              <span className="text-gray-600">正在进行</span>
              <span className="font-bold text-lg text-primary-600">{ongoingCount}</span>
              <span className="text-gray-400">场</span>
            </div>
          </div>
          <div className="bg-white/90 backdrop-blur-sm rounded-xl px-4 py-3 shadow-lg">
            <div className="flex items-center gap-2 text-sm">
              <MapPinIcon />
              <span className="text-gray-600">表演点位</span>
              <span className="font-bold text-lg text-secondary-600">{filteredSpots.length}</span>
              <span className="text-gray-400">个</span>
            </div>
          </div>
        </div>

        <div className="absolute right-4 bottom-4 z-20 bg-white/90 backdrop-blur-sm rounded-xl px-4 py-3 shadow-lg">
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-music" />
              <span className="text-gray-600">音乐类</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-performance" />
              <span className="text-gray-600">行为艺术</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-painting" />
              <span className="text-gray-600">绘画类</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-serif font-bold text-2xl text-gray-900 mb-2">热门表演</h2>
            <p className="text-gray-500">发现城市里最受欢迎的街头艺术</p>
          </div>
          <button
            onClick={() => navigate('/schedule')}
            className="text-primary-600 hover:text-primary-700 text-sm font-medium"
          >
            查看全部 →
          </button>
        </div>

        <div className="grid grid-cols-4 gap-6">
          {featuredPerformances.map((perf, index) => (
            <div key={perf.id} className="animate-slide-up" style={{ animationDelay: `${index * 0.1}s` }}>
              <PerformanceCard performance={perf} />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white border-t border-gray-100">
        <div className="max-w-7xl mx-auto px-4 py-12">
          <div className="grid grid-cols-3 gap-8">
            <FeatureCard
              icon={<Music className="text-music" size={28} />}
              title="音乐表演"
              description="吉他弹唱、手碟、小提琴、萨克斯等多种音乐形式，让城市充满旋律"
            />
            <FeatureCard
              icon={<TrendingUp className="text-yellow-500" size={28} />}
              title="行为艺术"
              description="活雕塑、默剧、魔术、街舞等精彩表演，带来惊喜与感动"
            />
            <FeatureCard
              icon={<Users className="text-painting" size={28} />}
              title="绘画创作"
              description="素描速写、喷绘艺术、水彩等现场创作，留下专属城市记忆"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function MapPinIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-secondary-500"
    >
      <path d="M20 10c0 7-8 12-8 12s-8-5-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="text-center p-6">
      <div className="w-16 h-16 mx-auto mb-4 bg-gray-50 rounded-2xl flex items-center justify-center">
        {icon}
      </div>
      <h3 className="font-serif font-bold text-lg text-gray-900 mb-2">{title}</h3>
      <p className="text-sm text-gray-500 leading-relaxed">{description}</p>
    </div>
  );
}
