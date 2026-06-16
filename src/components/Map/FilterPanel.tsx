import { Music, Theater, Palette, MapPin, SlidersHorizontal } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { PerformanceCategory } from '../../types';
import { spots } from '../../data/spots';

interface FilterPanelProps {
  onClose?: () => void;
}

const categoryOptions: { value: PerformanceCategory | 'all'; label: string; icon: typeof Music; color: string }[] = [
  { value: 'all', label: '全部', icon: SlidersHorizontal, color: 'bg-gray-500' },
  { value: 'music', label: '音乐类', icon: Music, color: 'bg-music' },
  { value: 'performance', label: '行为艺术类', icon: Theater, color: 'bg-performance' },
  { value: 'painting', label: '绘画类', icon: Palette, color: 'bg-painting' },
];

const areas = ['all', '黄浦区', '静安区', '徐汇区', '浦东新区', '长宁区', '杨浦区'];

export default function FilterPanel({ onClose }: FilterPanelProps) {
  const { selectedCategory, selectedArea, setSelectedCategory, setSelectedArea } = useAppStore();

  const areaCount = (area: string) => {
    if (area === 'all') return spots.length;
    return spots.filter((s) => s.area === area).length;
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-5 w-64">
      <div className="flex items-center justify-between mb-5">
        <h3 className="font-serif font-bold text-gray-900">筛选</h3>
        {onClose && (
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ×
          </button>
        )}
      </div>

      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">表演类型</h4>
        <div className="flex flex-wrap gap-2">
          {categoryOptions.map((option) => {
            const Icon = option.icon;
            const isActive = selectedCategory === option.value;
            return (
              <button
                key={option.value}
                onClick={() => setSelectedCategory(option.value)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-all ${
                  isActive
                    ? `${option.color} text-white shadow-md`
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Icon size={14} />
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">
          <MapPin size={14} className="inline mr-1.5" />
          区域
        </h4>
        <div className="space-y-1">
          {areas.map((area) => {
            const isActive = selectedArea === area;
            return (
              <button
                key={area}
                onClick={() => setSelectedArea(area)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                  isActive
                    ? 'bg-primary-50 text-primary-600 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <span>{area === 'all' ? '全部区域' : area}</span>
                <span className={`text-xs ${isActive ? 'text-primary-400' : 'text-gray-400'}`}>
                  {areaCount(area)}个点位
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
