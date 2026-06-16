import { useState } from 'react';
import { Plus, Edit2, Trash2, Power, Wrench, Search, X, MapPin, Users, Building2, Check } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { getCategoryBgColor, getCategoryText } from '../../utils/format';
import type { PerformanceSpot, PerformanceCategory, SpotStatus } from '../../types';

const FACILITIES_OPTIONS = ['电源', '遮阳棚', '灯光', '音响设备', '座椅', 'WiFi', '卫生间', '停车位'];

const AREA_OPTIONS = ['黄浦区', '静安区', '徐汇区', '长宁区', '杨浦区', '浦东新区', '普陀区', '虹口区'];

interface SpotFormData {
  name: string;
  area: string;
  address: string;
  category: PerformanceCategory;
  capacity: number;
  facilities: string[];
  x: number;
  y: number;
  description: string;
}

const defaultFormData: SpotFormData = {
  name: '',
  area: '黄浦区',
  address: '',
  category: 'music',
  capacity: 100,
  facilities: [],
  x: 50,
  y: 50,
  description: '',
};

export default function SpotManager() {
  const { spots, addSpot, updateSpot, disableSpot, enableSpot, setSpotMaintenance } = useAppStore();
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterArea, setFilterArea] = useState('all');
  const [filterStatus, setFilterStatus] = useState<SpotStatus | 'all'>('all');
  const [showModal, setShowModal] = useState(false);
  const [editingSpot, setEditingSpot] = useState<PerformanceSpot | null>(null);
  const [formData, setFormData] = useState<SpotFormData>(defaultFormData);

  const filteredSpots = spots.filter((spot) => {
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      if (
        !spot.name.toLowerCase().includes(keyword) &&
        !spot.area.toLowerCase().includes(keyword) &&
        !spot.address.toLowerCase().includes(keyword)
      ) {
        return false;
      }
    }
    if (filterArea !== 'all' && spot.area !== filterArea) return false;
    if (filterStatus !== 'all' && spot.status !== filterStatus) return false;
    return true;
  });

  const openAddModal = () => {
    setEditingSpot(null);
    setFormData(defaultFormData);
    setShowModal(true);
  };

  const openEditModal = (spot: PerformanceSpot) => {
    setEditingSpot(spot);
    setFormData({
      name: spot.name,
      area: spot.area,
      address: spot.address,
      category: spot.category,
      capacity: spot.capacity,
      facilities: spot.facilities || [],
      x: spot.x,
      y: spot.y,
      description: spot.description || '',
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingSpot(null);
    setFormData(defaultFormData);
  };

  const handleSubmit = () => {
    if (!formData.name.trim() || !formData.address.trim()) return;

    if (editingSpot) {
      updateSpot(editingSpot.id, {
        name: formData.name,
        area: formData.area,
        address: formData.address,
        category: formData.category,
        capacity: formData.capacity,
        facilities: formData.facilities,
        x: formData.x,
        y: formData.y,
        description: formData.description,
      });
    } else {
      addSpot({
        name: formData.name,
        area: formData.area,
        address: formData.address,
        category: formData.category,
        capacity: formData.capacity,
        facilities: formData.facilities,
        x: formData.x,
        y: formData.y,
        description: formData.description,
        status: 'available',
      });
    }
    closeModal();
  };

  const toggleFacility = (facility: string) => {
    setFormData((prev) => ({
      ...prev,
      facilities: prev.facilities.includes(facility)
        ? prev.facilities.filter((f) => f !== facility)
        : [...prev.facilities, facility],
    }));
  };

  const getStatusBadge = (status: SpotStatus) => {
    const styles: Record<SpotStatus, string> = {
      available: 'bg-green-100 text-green-700',
      occupied: 'bg-blue-100 text-blue-700',
      maintenance: 'bg-yellow-100 text-yellow-700',
      disabled: 'bg-gray-200 text-gray-500',
    };
    const labels: Record<SpotStatus, string> = {
      available: '空闲',
      occupied: '占用中',
      maintenance: '维护中',
      disabled: '已停用',
    };
    return (
      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">点位管理</h2>
          <p className="text-sm text-gray-500 mt-1">管理城市街头艺术表演点位</p>
        </div>
        <button
          onClick={openAddModal}
          className="flex items-center gap-2 px-4 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-sm"
        >
          <Plus size={18} />
          新增点位
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="搜索点位名称、区域、地址..."
              className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
            />
          </div>
          <select
            value={filterArea}
            onChange={(e) => setFilterArea(e.target.value)}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer pr-8"
          >
            <option value="all">全部区域</option>
            {AREA_OPTIONS.map((area) => (
              <option key={area} value={area}>
                {area}
              </option>
            ))}
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value as SpotStatus | 'all')}
            className="px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer pr-8"
          >
            <option value="all">全部状态</option>
            <option value="available">空闲</option>
            <option value="occupied">占用中</option>
            <option value="maintenance">维护中</option>
            <option value="disabled">已停用</option>
          </select>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-100">
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  点位信息
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  区域
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  类型
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  容量
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  状态
                </th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">
                  操作
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredSpots.map((spot) => (
                <tr key={spot.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-xl ${getCategoryBgColor(spot.category)} flex items-center justify-center flex-shrink-0`}>
                        <MapPin size={18} className="text-white" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-gray-900">{spot.name}</p>
                        <p className="text-xs text-gray-500 mt-0.5 truncate max-w-xs">{spot.address}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                      <Building2 size={14} className="text-gray-400" />
                      {spot.area}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`tag ${
                      spot.category === 'music' ? 'tag-music' :
                      spot.category === 'performance' ? 'tag-performance' : 'tag-painting'
                    }`}>
                      {getCategoryText(spot.category)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5 text-sm text-gray-600">
                      <Users size={14} className="text-gray-400" />
                      {spot.capacity} 人
                    </div>
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(spot.status)}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => openEditModal(spot)}
                        className="p-2 text-gray-500 hover:text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
                        title="编辑"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        onClick={() => setSpotMaintenance(spot.id, spot.status !== 'maintenance')}
                        className={`p-2 rounded-lg transition-colors ${
                          spot.status === 'maintenance'
                            ? 'text-yellow-600 bg-yellow-50'
                            : 'text-gray-500 hover:text-yellow-600 hover:bg-yellow-50'
                        }`}
                        title={spot.status === 'maintenance' ? '取消维护' : '设为维护'}
                      >
                        <Wrench size={16} />
                      </button>
                      {spot.status === 'disabled' ? (
                        <button
                          onClick={() => enableSpot(spot.id)}
                          className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                          title="启用"
                        >
                          <Power size={16} />
                        </button>
                      ) : (
                        <button
                          onClick={() => disableSpot(spot.id)}
                          className="p-2 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                          title="停用"
                        >
                          <Trash2 size={16} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredSpots.length === 0 && (
          <div className="text-center py-16">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
              <MapPin size={28} className="text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-600 mb-1">暂无点位数据</h3>
            <p className="text-sm text-gray-400">点击右上角按钮新增点位</p>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={closeModal} />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col animate-slide-up">
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900">
                {editingSpot ? '编辑点位' : '新增点位'}
              </h3>
              <button
                onClick={closeModal}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">点位名称 *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="请输入点位名称"
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">所属区域 *</label>
                  <select
                    value={formData.area}
                    onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer"
                  >
                    {AREA_OPTIONS.map((area) => (
                      <option key={area} value={area}>
                        {area}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">详细地址 *</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="请输入详细地址"
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">表演类型</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value as PerformanceCategory })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 appearance-none cursor-pointer"
                  >
                    <option value="music">音乐类</option>
                    <option value="performance">行为艺术类</option>
                    <option value="painting">绘画类</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">容纳人数</label>
                  <input
                    type="number"
                    min="1"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">坐标 X (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.x}
                    onChange={(e) => setFormData({ ...formData, x: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">坐标 Y (%)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.y}
                    onChange={(e) => setFormData({ ...formData, y: parseInt(e.target.value) || 0 })}
                    className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">配套设施</label>
                <div className="flex flex-wrap gap-2">
                  {FACILITIES_OPTIONS.map((facility) => {
                    const selected = formData.facilities.includes(facility);
                    return (
                      <button
                        key={facility}
                        type="button"
                        onClick={() => toggleFacility(facility)}
                        className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all flex items-center gap-1.5 ${
                          selected
                            ? 'bg-primary-500 text-white'
                            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                        }`}
                      >
                        {selected && <Check size={14} />}
                        {facility}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">点位描述</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="请输入点位描述信息..."
                  rows={3}
                  className="w-full px-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-primary-400 focus:ring-2 focus:ring-primary-100 resize-none"
                />
              </div>
            </div>

            <div className="px-6 py-4 border-t border-gray-100 flex justify-end gap-3">
              <button
                onClick={closeModal}
                className="px-5 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                className="px-5 py-2.5 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors shadow-sm"
              >
                {editingSpot ? '保存修改' : '确认新增'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
