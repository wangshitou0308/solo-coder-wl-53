import { useState } from 'react';
import { MapPin, Clock, Music, Theater, Palette, CheckCircle } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { spots } from '../../data/spots';
import { generateDateOptions, getCategoryBgColor, getCategoryText } from '../../utils/format';
import type { PerformanceCategory } from '../../types';

interface ApplicationFormProps {
  onSuccess?: () => void;
}

const categories: { value: PerformanceCategory; label: string; icon: typeof Music; types: string[] }[] = [
  { value: 'music', label: '音乐类', icon: Music, types: ['吉他弹唱', '手碟', '小提琴', '钢琴', '萨克斯', '其他'] },
  { value: 'performance', label: '行为艺术类', icon: Theater, types: ['活雕塑', '默剧', '魔术', '街舞', '杂技', '其他'] },
  { value: 'painting', label: '绘画类', icon: Palette, types: ['素描速写', '喷绘', '水彩', '沙画', '其他'] },
];

const equipmentOptions = ['音箱', '麦克风', '灯光', '画架', '道具箱', '遮阳伞', '座椅'];

export default function ApplicationForm({ onSuccess }: ApplicationFormProps) {
  const { addPerformance, userRole } = useAppStore();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    spotId: '',
    date: '',
    startTime: '14:00',
    endTime: '16:00',
    category: 'music' as PerformanceCategory,
    type: '',
    description: '',
    equipment: [] as string[],
  });
  const [submitted, setSubmitted] = useState(false);

  const dateOptions = generateDateOptions(14);
  const availableSpots = spots.filter((s) => s.status !== 'maintenance');
  const currentCategory = categories.find((c) => c.value === formData.category);

  const updateField = (field: string, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleEquipment = (eq: string) => {
    setFormData((prev) => ({
      ...prev,
      equipment: prev.equipment.includes(eq)
        ? prev.equipment.filter((e) => e !== eq)
        : [...prev.equipment, eq],
    }));
  };

  const handleSubmit = () => {
    addPerformance({
      artistId: 'artist-1',
      spotId: formData.spotId,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      type: formData.type,
      category: formData.category,
      status: 'pending',
      equipment: formData.equipment,
      description: formData.description,
    });
    setSubmitted(true);
    setTimeout(() => {
      onSuccess?.();
    }, 2000);
  };

  const isTimeValid = () => {
    const [startH, startM] = formData.startTime.split(':').map(Number);
    const [endH, endM] = formData.endTime.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    return endMinutes > startMinutes;
  };

  const canProceed = () => {
    if (step === 1) return formData.spotId && formData.date;
    if (step === 2) return formData.startTime && formData.endTime && isTimeValid();
    if (step === 3) return formData.type && formData.description;
    return true;
  };

  if (submitted) {
    return (
      <div className="bg-white rounded-2xl p-8 text-center animate-fade-in">
        <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
          <CheckCircle size={48} className="text-green-500" />
        </div>
        <h3 className="font-serif font-bold text-2xl text-gray-900 mb-2">申请已提交</h3>
        <p className="text-gray-500">管理员将在 24 小时内审核您的申请</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
      <div className="flex items-center justify-between mb-8">
        <h3 className="font-serif font-bold text-xl text-gray-900">申请表演点位</h3>
        <div className="flex items-center gap-2">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                s < step
                  ? 'bg-green-500 text-white'
                  : s === step
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-400'
              }`}
            >
              {s < step ? '✓' : s}
            </div>
          ))}
        </div>
      </div>

      {step === 1 && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <MapPin size={16} className="inline mr-1.5" />
              选择表演点位
            </label>
            <div className="grid grid-cols-2 gap-3">
              {availableSpots.slice(0, 6).map((spot) => (
                <button
                  key={spot.id}
                  onClick={() => updateField('spotId', spot.id)}
                  className={`p-4 rounded-xl border-2 text-left transition-all ${
                    formData.spotId === spot.id
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div className={`w-2 h-2 rounded-full ${getCategoryBgColor(spot.category)}`} />
                    <span className="font-medium text-gray-900">{spot.name}</span>
                  </div>
                  <p className="text-xs text-gray-500">{spot.area} · 容量{spot.capacity}人</p>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              选择日期
            </label>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {dateOptions.map((option) => (
                <button
                  key={option.date}
                  onClick={() => updateField('date', option.date)}
                  className={`flex-shrink-0 px-4 py-3 rounded-xl text-center transition-all ${
                    formData.date === option.date
                      ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                      : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  <div className="text-xs opacity-80">{option.weekday}</div>
                  <div className="font-semibold">{option.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              <Clock size={16} className="inline mr-1.5" />
              表演时段
            </label>
            <div className="flex items-center gap-4">
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">开始时间</label>
                <select
                  value={formData.startTime}
                  onChange={(e) => updateField('startTime', e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all"
                >
                  {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'].map((time) => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
              <span className="text-gray-400 mt-5">—</span>
              <div className="flex-1">
                <label className="text-xs text-gray-500 mb-1 block">结束时间</label>
                <select
                  value={formData.endTime}
                  onChange={(e) => updateField('endTime', e.target.value)}
                  className={`w-full px-4 py-3 rounded-xl border focus:ring-2 outline-none transition-all ${
                    !isTimeValid()
                      ? 'border-red-300 focus:border-red-500 focus:ring-red-100'
                      : 'border-gray-200 focus:border-primary-500 focus:ring-primary-100'
                  }`}
                >
                  {['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'].map((time) => (
                    <option key={time} value={time}>{time}</option>
                  ))}
                </select>
              </div>
            </div>
            {!isTimeValid() && (
              <p className="text-sm text-red-500 mt-2">结束时间必须晚于开始时间</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              表演类型
            </label>
            <div className="flex gap-3 mb-4">
              {categories.map((cat) => {
                const Icon = cat.icon;
                return (
                  <button
                    key={cat.value}
                    onClick={() => updateField('category', cat.value)}
                    className={`flex-1 flex flex-col items-center gap-2 py-4 rounded-xl transition-all ${
                      formData.category === cat.value
                        ? `${getCategoryBgColor(cat.value)} text-white shadow-lg`
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <Icon size={24} />
                    <span className="text-sm font-medium">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div>
              <label className="text-xs text-gray-500 mb-2 block">具体形式</label>
              <div className="flex flex-wrap gap-2">
                {currentCategory?.types.map((type) => (
                  <button
                    key={type}
                    onClick={() => updateField('type', type)}
                    className={`px-4 py-2 rounded-full text-sm transition-all ${
                      formData.type === type
                        ? 'bg-secondary-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-6 animate-fade-in">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              表演简介
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => updateField('description', e.target.value)}
              placeholder="请简要介绍您的表演内容和风格..."
              className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all resize-none h-32"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              所需设备（可多选）
            </label>
            <div className="flex flex-wrap gap-2">
              {equipmentOptions.map((eq) => (
                <button
                  key={eq}
                  onClick={() => toggleEquipment(eq)}
                  className={`px-4 py-2 rounded-full text-sm transition-all ${
                    formData.equipment.includes(eq)
                      ? 'bg-primary-500 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {eq}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-4">
            <h4 className="font-medium text-gray-900 mb-3">申请信息确认</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500">点位</span>
                <span className="text-gray-900">{spots.find(s => s.id === formData.spotId)?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">时间</span>
                <span className="text-gray-900">{formData.date} {formData.startTime}-{formData.endTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">类型</span>
                <span className="text-gray-900">{getCategoryText(formData.category)} · {formData.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">设备</span>
                <span className="text-gray-900">{formData.equipment.length > 0 ? formData.equipment.join('、') : '无'}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex gap-3 mt-8">
        {step > 1 && (
          <button
            onClick={() => setStep(step - 1)}
            className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium"
          >
            上一步
          </button>
        )}
        {step < 3 ? (
          <button
            onClick={() => setStep(step + 1)}
            disabled={!canProceed()}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${
              canProceed()
                ? 'bg-primary-500 text-white hover:bg-primary-600'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            下一步
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={!canProceed()}
            className={`flex-1 py-3 rounded-xl font-medium transition-all ${
              canProceed()
                ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg hover:shadow-primary-500/30'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            提交申请
          </button>
        )}
      </div>
    </div>
  );
}
