import { useState, useMemo } from 'react';
import {
  Video,
  Image,
  FileText,
  Plus,
  Edit2,
  Trash2,
  X,
  Play,
  Save,
  Upload,
  Link,
  Eye,
} from 'lucide-react';
import { useAppStore, getArtistById } from '../../store/useAppStore';
import type { PortfolioItem } from '../../types';

interface PortfolioManagerProps {
  artistId: string;
}

type TabType = 'video' | 'image' | 'text';

const TABS: { key: TabType; label: string; icon: typeof Video }[] = [
  { key: 'video', label: '视频', icon: Video },
  { key: 'image', label: '图片', icon: Image },
  { key: 'text', label: '文案', icon: FileText },
];

const DEFAULT_ITEMS: Record<TabType, { title: string; url?: string; thumbnail?: string; description?: string }[]> = {
  video: [
    { title: '人民广场民谣现场', thumbnail: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=400&h=300&fit=crop', description: '上周六在人民广场的演出片段，唱了三首原创' },
    { title: '吉他弹唱《安河桥》', thumbnail: 'https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=400&h=300&fit=crop', description: '经典翻唱，现场观众合唱版本' },
  ],
  image: [
    { title: '演出现场抓拍', thumbnail: 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=300&fit=crop', description: '摄影师朋友帮忙拍的现场照片' },
    { title: '观众互动', thumbnail: 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=400&h=300&fit=crop', description: '和小朋友的互动瞬间' },
    { title: '舞台全景', thumbnail: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=300&fit=crop', description: '夕阳下的演出现场' },
  ],
  text: [
    { title: '街头音乐日记', description: '今天在人民广场唱了两个小时，遇到了很多温暖的人。有个小朋友给我递了一颗糖，说姐姐你唱得真好听。那一刻觉得，所有的辛苦都值得了。' },
    { title: '原创歌词分享', description: '《城市的风》\n\n城市的风吹过我的脸\n我抱着吉他唱着思念\n远方的你是否能听见\n这来自街头的眷恋\n\n霓虹灯下的影子拉长\n我用歌声把故事讲完\n如果你路过请别匆忙\n停下来听这首时光' },
  ],
};

interface FormState {
  id?: string;
  title: string;
  url: string;
  thumbnail: string;
  description: string;
}

const emptyForm: FormState = {
  title: '',
  url: '',
  thumbnail: '',
  description: '',
};

export default function PortfolioManager({ artistId }: PortfolioManagerProps) {
  const { artists, addPortfolioItem, updatePortfolioItem, deletePortfolioItem } = useAppStore();
  const artist = getArtistById(artistId);

  const [activeTab, setActiveTab] = useState<TabType>('video');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<PortfolioItem | null>(null);
  const [formData, setFormData] = useState<FormState>(emptyForm);
  const [previewItem, setPreviewItem] = useState<PortfolioItem | null>(null);

  const portfolioItems = useMemo(() => {
    const items = artist?.portfolio || [];
    if (items.length === 0) {
      return DEFAULT_ITEMS[activeTab].map((item, idx) => ({
        id: `demo-${activeTab}-${idx}`,
        artistId,
        type: activeTab,
        ...item,
        createdAt: '2024-01-15 10:00',
      })) as PortfolioItem[];
    }
    return items.filter((i) => i.type === activeTab);
  }, [artist?.portfolio, activeTab, artistId]);

  const filteredItems = useMemo(
    () => portfolioItems.filter((item) => item.type === activeTab),
    [portfolioItems, activeTab]
  );

  const openAddModal = () => {
    setEditingItem(null);
    setFormData(emptyForm);
    setShowModal(true);
  };

  const openEditModal = (item: PortfolioItem) => {
    setEditingItem(item);
    setFormData({
      id: item.id,
      title: item.title,
      url: item.url || '',
      thumbnail: item.thumbnail || '',
      description: item.description || '',
    });
    setShowModal(true);
  };

  const handleSubmit = () => {
    if (!formData.title.trim()) return;

    if (editingItem) {
      updatePortfolioItem(editingItem.id, {
        title: formData.title,
        url: formData.url || undefined,
        thumbnail: formData.thumbnail || undefined,
        description: formData.description || undefined,
      });
    } else {
      addPortfolioItem({
        artistId,
        type: activeTab,
        title: formData.title,
        url: formData.url || undefined,
        thumbnail: formData.thumbnail || undefined,
        description: formData.description || undefined,
      });
    }
    setShowModal(false);
    setEditingItem(null);
    setFormData(emptyForm);
  };

  const handleDelete = (itemId: string) => {
    if (window.confirm('确定要删除这个作品吗？')) {
      deletePortfolioItem(itemId);
    }
  };

  const canSubmit = formData.title.trim().length > 0;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex gap-1 p-1 bg-gray-100 rounded-xl">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.key
                      ? 'bg-white text-primary-600 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Icon size={16} />
                  {tab.label}
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-xs ${
                      activeTab === tab.key ? 'bg-primary-100 text-primary-600' : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {filteredItems.length}
                  </span>
                </button>
              );
            })}
          </div>
          <button
            onClick={openAddModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors shadow-sm"
          >
            <Plus size={16} />
            添加{TABS.find((t) => t.key === activeTab)?.label}
          </button>
        </div>
      </div>

      <div className="p-5">
        {filteredItems.length === 0 ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-2xl flex items-center justify-center">
              {activeTab === 'video' && <Video size={32} className="text-gray-400" />}
              {activeTab === 'image' && <Image size={32} className="text-gray-400" />}
              {activeTab === 'text' && <FileText size={32} className="text-gray-400" />}
            </div>
            <p className="text-gray-500 mb-4">暂无{TABS.find((t) => t.key === activeTab)?.label}作品</p>
            <button
              onClick={openAddModal}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-50 text-primary-600 rounded-lg text-sm font-medium hover:bg-primary-100 transition-colors"
            >
              <Plus size={16} />
              添加第一个作品
            </button>
          </div>
        ) : (
          <>
            {activeTab === 'video' && (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="group relative rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all cursor-pointer"
                    onClick={() => setPreviewItem(item)}
                  >
                    <div className="aspect-video relative bg-gray-100">
                      {item.thumbnail ? (
                        <img
                          src={item.thumbnail}
                          alt={item.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <Video size={40} className="text-gray-300" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center">
                          <Play size={20} className="text-primary-500 ml-1" />
                        </div>
                      </div>
                      <div className="absolute top-2 left-2 px-2 py-1 bg-black/60 rounded-md">
                        <Play size={12} className="text-white inline mr-1" />
                        <span className="text-white text-xs">视频</span>
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-medium text-gray-900 text-sm truncate mb-1">{item.title}</h4>
                      {item.description && (
                        <p className="text-xs text-gray-500 line-clamp-2">{item.description}</p>
                      )}
                    </div>
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 bg-white/90 rounded-lg hover:bg-white text-gray-600 hover:text-primary-600 transition-colors shadow-sm"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 bg-white/90 rounded-lg hover:bg-red-50 text-gray-600 hover:text-red-500 transition-colors shadow-sm"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'image' && (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="group relative rounded-xl overflow-hidden border border-gray-100 hover:shadow-lg transition-all cursor-pointer aspect-square"
                    onClick={() => setPreviewItem(item)}
                  >
                    {item.thumbnail ? (
                      <img
                        src={item.thumbnail}
                        alt={item.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                        <Image size={32} className="text-gray-300" />
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
                      <div className="absolute bottom-0 left-0 right-0 p-3">
                        <h4 className="font-medium text-white text-sm truncate">{item.title}</h4>
                      </div>
                    </div>
                    <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => openEditModal(item)}
                        className="p-1.5 bg-white/90 rounded-lg hover:bg-white text-gray-600 hover:text-primary-600 transition-colors shadow-sm"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 bg-white/90 rounded-lg hover:bg-red-50 text-gray-600 hover:text-red-500 transition-colors shadow-sm"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'text' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredItems.map((item) => (
                  <div
                    key={item.id}
                    className="group relative p-5 rounded-xl border border-gray-100 hover:shadow-lg hover:border-primary-200 transition-all cursor-pointer bg-gradient-to-br from-gray-50 to-white"
                    onClick={() => setPreviewItem(item)}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 bg-secondary-100 rounded-xl flex items-center justify-center flex-shrink-0">
                        <FileText size={20} className="text-secondary-600" />
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => openEditModal(item)}
                          className="p-1.5 bg-gray-100 rounded-lg hover:bg-primary-100 text-gray-600 hover:text-primary-600 transition-colors"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-1.5 bg-gray-100 rounded-lg hover:bg-red-100 text-gray-600 hover:text-red-500 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                    <h4 className="font-serif font-bold text-lg text-gray-900 mb-2 line-clamp-1">{item.title}</h4>
                    {item.description && (
                      <p className="text-sm text-gray-600 line-clamp-4 leading-relaxed whitespace-pre-wrap">
                        {item.description}
                      </p>
                    )}
                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-xs text-gray-400">{item.createdAt}</span>
                      <span className="text-xs text-primary-500 flex items-center gap-1">
                        <Eye size={12} />
                        查看详情
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowModal(false)}>
          <div
            className="bg-white rounded-2xl w-full max-w-lg animate-fade-in max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-serif font-bold text-xl">
                {editingItem ? '编辑作品' : `添加${TABS.find((t) => t.key === activeTab)?.label}`}
              </h3>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            <div className="p-5 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">标题</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="请输入作品标题"
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all"
                />
              </div>

              {activeTab !== 'text' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {activeTab === 'video' ? '视频链接' : '图片链接'}
                    </label>
                    <div className="flex gap-2">
                      <div className="flex-1 relative">
                        <Link size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="url"
                          value={formData.url}
                          onChange={(e) => setFormData({ ...formData, url: e.target.value })}
                          placeholder="请输入链接地址"
                          className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all"
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">缩略图链接</label>
                    <div className="flex gap-3">
                      <div className="flex-1 relative">
                        <Upload size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                          type="url"
                          value={formData.thumbnail}
                          onChange={(e) => setFormData({ ...formData, thumbnail: e.target.value })}
                          placeholder="请输入缩略图链接"
                          className="w-full pl-9 pr-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all"
                        />
                      </div>
                      {formData.thumbnail && (
                        <div className="w-16 h-16 rounded-xl overflow-hidden border border-gray-200 flex-shrink-0">
                          <img
                            src={formData.thumbnail}
                            alt="预览"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  {activeTab === 'text' ? '文案内容' : '描述（可选）'}
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder={activeTab === 'text' ? '请输入文案内容...' : '简要描述这个作品...'}
                  className={`w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all resize-none ${
                    activeTab === 'text' ? 'h-48' : 'h-24'
                  }`}
                />
                <div className="text-xs text-gray-400 mt-1 text-right">
                  {formData.description.length} 字
                </div>
              </div>
            </div>

            <div className="flex gap-3 p-5 border-t border-gray-100">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-3 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium"
              >
                取消
              </button>
              <button
                onClick={handleSubmit}
                disabled={!canSubmit}
                className={`flex-1 py-3 rounded-xl font-medium transition-all flex items-center justify-center gap-1.5 ${
                  canSubmit
                    ? 'bg-primary-500 text-white hover:bg-primary-600 shadow-lg shadow-primary-500/20'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                <Save size={18} />
                {editingItem ? '保存修改' : '添加作品'}
              </button>
            </div>
          </div>
        </div>
      )}

      {previewItem && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4" onClick={() => setPreviewItem(null)}>
          <div
            className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto animate-fade-in"
            onClick={(e) => e.stopPropagation()}
          >
            {previewItem.thumbnail && previewItem.type !== 'text' && (
              <div className="relative aspect-video bg-gray-100">
                <img
                  src={previewItem.thumbnail}
                  alt={previewItem.title}
                  className="w-full h-full object-cover"
                />
                {previewItem.type === 'video' && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-lg">
                      <Play size={28} className="text-primary-500 ml-1" />
                    </div>
                  </div>
                )}
              </div>
            )}
            <div className="p-6">
              <div className="flex items-start justify-between mb-4">
                <h3 className="font-serif font-bold text-2xl text-gray-900">{previewItem.title}</h3>
                <button
                  onClick={() => setPreviewItem(null)}
                  className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors flex-shrink-0 ml-4"
                >
                  <X size={20} />
                </button>
              </div>
              {previewItem.url && (
                <a
                  href={previewItem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-primary-50 text-primary-600 rounded-lg text-sm font-medium hover:bg-primary-100 transition-colors mb-4"
                >
                  <Link size={14} />
                  查看原链接
                </a>
              )}
              {previewItem.description && (
                <div className="prose prose-sm max-w-none text-gray-600 whitespace-pre-wrap leading-relaxed">
                  {previewItem.description}
                </div>
              )}
              <div className="mt-6 pt-4 border-t border-gray-100 text-xs text-gray-400">
                创建于 {previewItem.createdAt}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
