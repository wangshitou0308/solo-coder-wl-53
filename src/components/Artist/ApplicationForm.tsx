import { useState, useEffect, useMemo } from 'react';
import {
  MapPin,
  Clock,
  Music,
  Theater,
  Palette,
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  Trash2,
  FileText,
  AlertCircle,
  Sparkles,
  Users,
  Zap,
  Save,
  Send,
  X,
} from 'lucide-react';
import { useAppStore, getSpotById, getArtistById } from '../../store/useAppStore';
import { generateDateOptions, getCategoryBgColor, getCategoryText, formatNumber } from '../../utils/format';
import type { PerformanceCategory, ApplicationStep, DraftApplication, Performance } from '../../types';

interface ApplicationFormProps {
  onSuccess?: () => void;
  artistId?: string;
}

const STEPS: { key: ApplicationStep; label: string; num: number }[] = [
  { key: 'basic', label: '基本信息', num: 1 },
  { key: 'schedule', label: '排期信息', num: 2 },
  { key: 'content', label: '表演内容', num: 3 },
  { key: 'confirm', label: '确认预览', num: 4 },
];

const categories: {
  value: PerformanceCategory;
  label: string;
  icon: typeof Music;
  types: string[];
}[] = [
  { value: 'music', label: '音乐类', icon: Music, types: ['吉他弹唱', '手碟', '小提琴', '钢琴', '萨克斯', '其他'] },
  { value: 'performance', label: '行为艺术类', icon: Theater, types: ['活雕塑', '默剧', '魔术', '街舞', '杂技', '其他'] },
  { value: 'painting', label: '绘画类', icon: Palette, types: ['素描速写', '喷绘', '水彩', '沙画', '其他'] },
];

const equipmentOptions = ['音箱', '麦克风', '灯光', '画架', '道具箱', '遮阳伞', '座椅'];

const statusBadgeMap: Record<string, { label: string; className: string }> = {
  available: { label: '空闲', className: 'bg-green-100 text-green-700' },
  occupied: { label: '占用', className: 'bg-red-100 text-red-700' },
  maintenance: { label: '维护', className: 'bg-yellow-100 text-yellow-700' },
  disabled: { label: '停用', className: 'bg-gray-100 text-gray-700' },
};

const DEFAULT_ARTIST_ID = 'artist-1';

export default function ApplicationForm({ onSuccess, artistId = DEFAULT_ARTIST_ID }: ApplicationFormProps) {
  const {
    spots,
    drafts,
    saveDraft,
    deleteDraft,
    addPerformance,
    checkScheduleConflict,
    getFreeSpots,
  } = useAppStore();

  const [currentStepIdx, setCurrentStepIdx] = useState(0);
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
  const [restoredDraftId, setRestoredDraftId] = useState<string | null>(null);

  const currentStep = STEPS[currentStepIdx];
  const dateOptions = generateDateOptions(14);
  const currentCategory = categories.find((c) => c.value === formData.category);

  const artistDrafts = useMemo(
    () => drafts.filter((d) => d.artistId === artistId),
    [drafts, artistId]
  );

  const availableSpots = useMemo(
    () => spots.filter((s) => s.status !== 'disabled' && s.status !== 'maintenance'),
    [spots]
  );

  const conflictPerformance = useMemo(() => {
    if (currentStep.key !== 'schedule') return null;
    if (!formData.date || !formData.startTime || !formData.endTime) return null;
    return checkScheduleConflict(artistId, formData.date, formData.startTime, formData.endTime);
  }, [checkScheduleConflict, artistId, formData.date, formData.startTime, formData.endTime, currentStep.key]);

  const freeSpots = useMemo(() => {
    if (currentStep.key !== 'schedule') return [];
    if (!formData.date || !formData.startTime || !formData.endTime) return [];
    return getFreeSpots(formData.date, formData.startTime, formData.endTime, formData.category);
  }, [getFreeSpots, formData.date, formData.startTime, formData.endTime, formData.category, currentStep.key]);

  useEffect(() => {
    const stepKey = currentStep.key;
    const dataToSave: Partial<typeof formData> = {};

    if (stepKey === 'basic' || currentStepIdx > 0) {
      if (formData.spotId) dataToSave.spotId = formData.spotId;
      if (formData.date) dataToSave.date = formData.date;
    }
    if (stepKey === 'schedule' || currentStepIdx > 1) {
      dataToSave.startTime = formData.startTime;
      dataToSave.endTime = formData.endTime;
      dataToSave.category = formData.category;
    }
    if (stepKey === 'content' || currentStepIdx > 2) {
      if (formData.type) dataToSave.type = formData.type;
      if (formData.description) dataToSave.description = formData.description;
      dataToSave.equipment = formData.equipment;
    }

    if (Object.keys(dataToSave).length > 0) {
      const draftPayload: Omit<DraftApplication, 'id' | 'updatedAt'> = {
        artistId,
        currentStep: stepKey,
        data: dataToSave,
      };
      if (restoredDraftId) {
        (draftPayload as DraftApplication).id = restoredDraftId;
      }
      saveDraft(draftPayload);
    }
  }, [formData, currentStep.key, currentStepIdx, artistId, saveDraft, restoredDraftId]);

  const updateField = <K extends keyof typeof formData>(field: K, value: (typeof formData)[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const toggleEquipment = (eq: string) => {
    setFormData((prev) => ({
      ...prev,
      equipment: prev.equipment.includes(eq) ? prev.equipment.filter((e) => e !== eq) : [...prev.equipment, eq],
    }));
  };

  const restoreDraft = (draft: DraftApplication) => {
    setFormData({
      spotId: draft.data.spotId || '',
      date: draft.data.date || '',
      startTime: draft.data.startTime || '14:00',
      endTime: draft.data.endTime || '16:00',
      category: draft.data.category || 'music',
      type: draft.data.type || '',
      description: draft.data.description || '',
      equipment: draft.data.equipment || [],
    });
    const stepIdx = STEPS.findIndex((s) => s.key === draft.currentStep);
    setCurrentStepIdx(stepIdx >= 0 ? stepIdx : 0);
    setRestoredDraftId(draft.id);
  };

  const handleDeleteDraft = (draftId: string) => {
    deleteDraft(draftId);
    if (restoredDraftId === draftId) {
      setRestoredDraftId(null);
    }
  };

  const isTimeValid = () => {
    const [startH, startM] = formData.startTime.split(':').map(Number);
    const [endH, endM] = formData.endTime.split(':').map(Number);
    const startMinutes = startH * 60 + startM;
    const endMinutes = endH * 60 + endM;
    return endMinutes > startMinutes;
  };

  const canProceed = () => {
    switch (currentStep.key) {
      case 'basic':
        return formData.spotId && formData.date;
      case 'schedule':
        return formData.startTime && formData.endTime && isTimeValid() && !conflictPerformance;
      case 'content':
        return formData.type && formData.description.trim().length > 0;
      case 'confirm':
        return true;
    }
  };

  const goNext = () => {
    if (currentStepIdx < STEPS.length - 1 && canProceed()) {
      setCurrentStepIdx(currentStepIdx + 1);
    }
  };

  const goPrev = () => {
    if (currentStepIdx > 0) {
      setCurrentStepIdx(currentStepIdx - 1);
    }
  };

  const handleSubmit = () => {
    addPerformance({
      artistId,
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
    if (restoredDraftId) {
      deleteDraft(restoredDraftId);
    }
    setSubmitted(true);
    setTimeout(() => {
      onSuccess?.();
    }, 2000);
  };

  const selectedSpot = getSpotById(formData.spotId);
  const conflictSpot = conflictPerformance ? getSpotById(conflictPerformance.spotId) : null;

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
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center justify-between mb-6">
          <h3 className="font-serif font-bold text-xl text-gray-900">申请表演点位</h3>
        </div>

        {artistDrafts.length > 0 && (
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="flex items-center gap-2 mb-3">
              <FileText size={18} className="text-amber-600" />
              <span className="font-medium text-amber-800">草稿箱 ({artistDrafts.length})</span>
            </div>
            <div className="space-y-2">
              {artistDrafts.map((draft) => {
                const draftSpot = draft.data.spotId ? getSpotById(draft.data.spotId) : null;
                return (
                  <div
                    key={draft.id}
                    className={`flex items-center justify-between p-3 rounded-lg transition-colors ${
                      restoredDraftId === draft.id ? 'bg-amber-100 border border-amber-300' : 'bg-white hover:bg-amber-50'
                    }`}
                  >
                    <button
                      onClick={() => restoreDraft(draft)}
                      className="flex-1 text-left"
                    >
                      <div className="text-sm font-medium text-gray-900">
                        {draftSpot?.name || '未选择点位'}
                      </div>
                      <div className="text-xs text-gray-500 mt-0.5">
                        {draft.data.date || '未选择日期'} · Step{STEPS.find((s) => s.key === draft.currentStep)?.num} · 更新于 {draft.updatedAt}
                      </div>
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteDraft(draft.id);
                      }}
                      className="p-1.5 rounded-lg hover:bg-red-100 text-gray-400 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {STEPS.map((s, idx) => (
              <div key={s.key} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all ${
                    idx < currentStepIdx
                      ? 'bg-green-500 text-white'
                      : idx === currentStepIdx
                      ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                      : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {idx < currentStepIdx ? <CheckCircle size={16} /> : s.num}
                </div>
                {idx < STEPS.length - 1 && (
                  <div
                    className={`w-8 h-0.5 mx-1 ${
                      idx < currentStepIdx ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="text-sm text-gray-500">
            {currentStep.num} / {STEPS.length} · {currentStep.label}
          </div>
        </div>
      </div>

      <div className="p-6">
        {currentStep.key === 'basic' && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                <MapPin size={16} className="inline mr-1.5" />
                选择表演点位
              </label>
              <div className="grid grid-cols-2 gap-3">
                {availableSpots.map((spot) => (
                  <button
                    key={spot.id}
                    onClick={() => updateField('spotId', spot.id)}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${
                      formData.spotId === spot.id
                        ? 'border-primary-500 bg-primary-50'
                        : 'border-gray-100 hover:border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${getCategoryBgColor(spot.category)}`} />
                        <span className="font-medium text-gray-900 text-sm">{spot.name}</span>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          statusBadgeMap[spot.status]?.className
                        }`}
                      >
                        {statusBadgeMap[spot.status]?.label}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mb-2">
                      <span className="flex items-center gap-1">
                        <Users size={12} />
                        {spot.capacity}人
                      </span>
                      <span>{spot.area}</span>
                    </div>
                    {spot.facilities && spot.facilities.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {spot.facilities.slice(0, 3).map((f) => (
                          <span
                            key={f}
                            className="px-1.5 py-0.5 bg-gray-100 text-gray-600 rounded text-xs"
                          >
                            {f}
                          </span>
                        ))}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                选择日期（未来14天）
              </label>
              <div className="flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
                {dateOptions.map((option) => (
                  <button
                    key={option.date}
                    onClick={() => updateField('date', option.date)}
                    className={`flex-shrink-0 px-4 py-3 rounded-xl text-center transition-all min-w-[80px] ${
                      formData.date === option.date
                        ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/30'
                        : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                    }`}
                  >
                    <div className={`text-xs ${formData.date === option.date ? 'opacity-80' : 'opacity-70'}`}>
                      {option.weekday}
                    </div>
                    <div className="font-semibold text-sm mt-0.5">{option.label}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {currentStep.key === 'schedule' && (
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
                    {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00'].map(
                      (time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      )
                    )}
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
                    {['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'].map(
                      (time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      )
                    )}
                  </select>
                </div>
              </div>
              {!isTimeValid() && (
                <p className="text-sm text-red-500 mt-2 flex items-center gap-1">
                  <AlertCircle size={14} />
                  结束时间必须晚于开始时间
                </p>
              )}
            </div>

            {conflictPerformance && (
              <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle size={18} className="text-red-500" />
                  <span className="font-medium text-red-700">时间冲突检测</span>
                </div>
                <div className="bg-white rounded-lg p-4 border border-red-100">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-medium text-gray-900">{conflictPerformance.type}</div>
                      <div className="text-sm text-gray-500 mt-1">
                        {getArtistById(conflictPerformance.artistId)?.name} · {conflictSpot?.name}
                      </div>
                    </div>
                    <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-700">
                      冲突
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Clock size={14} />
                      {conflictPerformance.startTime} - {conflictPerformance.endTime}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin size={14} />
                      {conflictSpot?.area}
                    </span>
                  </div>
                </div>
                <p className="text-sm text-red-600 mt-3">
                  请调整时间段或选择其他点位
                </p>
              </div>
            )}

            {freeSpots.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-3">
                  <Sparkles size={16} className="inline mr-1.5 text-primary-500" />
                  空闲点位推荐（当前时段可用）
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {freeSpots.slice(0, 4).map((spot) => (
                    <button
                      key={spot.id}
                      onClick={() => updateField('spotId', spot.id)}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        formData.spotId === spot.id
                          ? 'border-green-500 bg-green-50'
                          : 'border-gray-100 hover:border-green-300 hover:bg-green-50/50'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="font-medium text-gray-900 text-sm">{spot.name}</span>
                        <span className="flex items-center gap-1 text-xs text-green-600">
                          <Zap size={12} />
                          空闲
                        </span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {spot.area} · 容量{spot.capacity}人
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {currentStep.key === 'content' && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">表演大类</label>
              <div className="flex gap-3">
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
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">细分类型</label>
              <div className="flex flex-wrap gap-2">
                {currentCategory?.types.map((type) => (
                  <button
                    key={type}
                    onClick={() => updateField('type', type)}
                    className={`px-4 py-2 rounded-full text-sm transition-all ${
                      formData.type === type
                        ? 'bg-secondary-500 text-white shadow-md'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">表演简介</label>
              <textarea
                value={formData.description}
                onChange={(e) => updateField('description', e.target.value)}
                placeholder="请简要介绍您的表演内容和风格..."
                className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all resize-none h-32"
              />
              <div className="text-xs text-gray-400 mt-1 text-right">
                {formData.description.length} 字
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">所需设备（可多选）</label>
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
          </div>
        )}

        {currentStep.key === 'confirm' && (
          <div className="space-y-6 animate-fade-in">
            <div className="bg-gradient-to-r from-primary-50 to-amber-50 rounded-xl p-5 border border-primary-100">
              <h4 className="font-medium text-gray-900 mb-4 flex items-center gap-2">
                <FileText size={18} className="text-primary-500" />
                申请信息确认
              </h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between items-start py-2 border-b border-primary-100/50">
                  <span className="text-gray-500 w-24 flex-shrink-0">点位</span>
                  <span className="text-gray-900 font-medium flex-1 text-right">
                    {selectedSpot?.name || '-'}
                    <div className="text-xs text-gray-500 font-normal mt-0.5">
                      {selectedSpot?.area} · 容量{selectedSpot?.capacity}人
                    </div>
                  </span>
                </div>
                <div className="flex justify-between items-start py-2 border-b border-primary-100/50">
                  <span className="text-gray-500 w-24 flex-shrink-0">日期</span>
                  <span className="text-gray-900 font-medium flex-1 text-right">
                    {formData.date || '-'}
                  </span>
                </div>
                <div className="flex justify-between items-start py-2 border-b border-primary-100/50">
                  <span className="text-gray-500 w-24 flex-shrink-0">时段</span>
                  <span className="text-gray-900 font-medium flex-1 text-right">
                    {formData.startTime} - {formData.endTime}
                  </span>
                </div>
                <div className="flex justify-between items-start py-2 border-b border-primary-100/50">
                  <span className="text-gray-500 w-24 flex-shrink-0">表演类型</span>
                  <span className="text-gray-900 font-medium flex-1 text-right">
                    {getCategoryText(formData.category)} · {formData.type || '-'}
                  </span>
                </div>
                <div className="flex justify-between items-start py-2 border-b border-primary-100/50">
                  <span className="text-gray-500 w-24 flex-shrink-0">所需设备</span>
                  <span className="text-gray-900 font-medium flex-1 text-right">
                    {formData.equipment.length > 0 ? formData.equipment.join('、') : '无'}
                  </span>
                </div>
                <div className="flex justify-between items-start py-2">
                  <span className="text-gray-500 w-24 flex-shrink-0">表演简介</span>
                  <span className="text-gray-900 flex-1 text-right whitespace-pre-wrap">
                    {formData.description || '-'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <div className="flex items-start gap-3">
                <AlertCircle size={18} className="text-blue-500 mt-0.5 flex-shrink-0" />
                <div className="text-sm text-blue-700">
                  <p className="font-medium mb-1">提交须知</p>
                  <ul className="space-y-1 list-disc list-inside text-blue-600/90 text-xs">
                    <li>管理员将在24小时内审核您的申请</li>
                    <li>申请通过后，请按时到达点位</li>
                    <li>如需取消请提前12小时操作</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="flex gap-3 p-6 pt-0">
        {currentStepIdx > 0 && (
          <button
            onClick={goPrev}
            className="flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium"
          >
            <ChevronLeft size={18} />
            上一步
          </button>
        )}
        {currentStepIdx < STEPS.length - 1 ? (
          <button
            onClick={goNext}
            disabled={!canProceed()}
            className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl font-medium transition-all ${
              canProceed()
                ? 'bg-primary-500 text-white hover:bg-primary-600 shadow-lg shadow-primary-500/20'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            下一步
            <ChevronRight size={18} />
          </button>
        ) : (
          <>
            <button
              onClick={() => {
                const stepKey = currentStep.key;
                const dataToSave: Partial<typeof formData> = { ...formData };
                const draftPayload: Omit<DraftApplication, 'id' | 'updatedAt'> = {
                  artistId,
                  currentStep: stepKey,
                  data: dataToSave,
                };
                if (restoredDraftId) {
                  (draftPayload as DraftApplication).id = restoredDraftId;
                }
                saveDraft(draftPayload);
              }}
              className="flex items-center justify-center gap-1.5 px-6 py-3 rounded-xl border border-primary-300 text-primary-600 hover:bg-primary-50 transition-colors font-medium bg-primary-50/50"
            >
              <Save size={18} />
              保存草稿
            </button>
            <button
              onClick={handleSubmit}
              disabled={!canProceed()}
              className={`flex-1 flex items-center justify-center gap-1.5 py-3 rounded-xl font-medium transition-all ${
                canProceed()
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg hover:shadow-primary-500/30'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <Send size={18} />
              提交申请
            </button>
          </>
        )}
      </div>
    </div>
  );
}
