import { useState, useRef } from 'react';
import { Calendar, FileText, User, Settings, Plus, Upload, Check, X } from 'lucide-react';
import CalendarView from '../components/Artist/CalendarView';
import ApplicationForm from '../components/Artist/ApplicationForm';
import { useAppStore, getArtistById } from '../store/useAppStore';
import { artists } from '../data/artists';

export default function ArtistCenter() {
  const [activeTab, setActiveTab] = useState('calendar');
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [videoTitle, setVideoTitle] = useState('');
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { userRole, performances } = useAppStore();

  const currentArtist = userRole === 'artist' ? artists[0] : null;
  const artistPerformances = currentArtist
    ? performances.filter((p) => p.artistId === currentArtist.id)
    : [];

  const menuItems = [
    { id: 'calendar', label: '排期日历', icon: Calendar },
    { id: 'applications', label: '申请记录', icon: FileText },
    { id: 'profile', label: '个人主页', icon: User },
    { id: 'settings', label: '账号设置', icon: Settings },
  ];

  if (userRole !== 'artist') {
    return (
      <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <User size={36} className="text-gray-300" />
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">切换到艺人视角</h2>
          <p className="text-gray-500 mb-6">请在右上角切换角色为艺人以使用此功能</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto p-6">
        <div className="flex gap-6">
          <div className="w-56 flex-shrink-0">
            <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-6">
              {currentArtist && (
                <div className="text-center mb-6 pb-6 border-b border-gray-100">
                  <img
                    src={currentArtist.avatar}
                    alt={currentArtist.name}
                    className="w-20 h-20 mx-auto rounded-2xl object-cover mb-3"
                  />
                  <h3 className="font-serif font-bold text-lg">{currentArtist.name}</h3>
                  <p className="text-sm text-gray-500">{currentArtist.type}</p>
                  <div className="flex items-center justify-center gap-4 mt-3 text-sm">
                    <div className="text-center">
                      <div className="font-semibold text-gray-900">{artistPerformances.length}</div>
                      <div className="text-xs text-gray-400">表演场次</div>
                    </div>
                    <div className="w-px h-8 bg-gray-200" />
                    <div className="text-center">
                      <div className="font-semibold text-gray-900">{currentArtist.followers}</div>
                      <div className="text-xs text-gray-400">粉丝</div>
                    </div>
                  </div>
                </div>
              )}

              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                        activeTab === item.id
                          ? 'bg-primary-50 text-primary-600'
                          : 'text-gray-600 hover:bg-gray-50'
                      }`}
                    >
                      <Icon size={18} />
                      {item.label}
                    </button>
                  );
                })}
              </nav>
            </div>

            <button
              onClick={() => setShowApplyForm(true)}
              className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-xl font-medium hover:shadow-lg hover:shadow-primary-500/30 transition-all"
            >
              <Plus size={18} />
              申请新点位
            </button>
          </div>

          <div className="flex-1">
            {activeTab === 'calendar' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-serif font-bold text-xl">排期日历</h2>
                  <button
                    onClick={() => setShowApplyForm(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors"
                  >
                    <Plus size={16} />
                    申请表演
                  </button>
                </div>
                <CalendarView artistId={currentArtist?.id} />
              </div>
            )}

            {activeTab === 'applications' && (
              <div>
                <h2 className="font-serif font-bold text-xl mb-6">申请记录</h2>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">日期</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">点位</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">类型</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">时段</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {artistPerformances.map((perf) => {
                        const spot = artists.find(a => a.id === perf.artistId);
                        const statusColors: Record<string, string> = {
                          pending: 'bg-yellow-100 text-yellow-700',
                          approved: 'bg-green-100 text-green-700',
                          rejected: 'bg-red-100 text-red-700',
                          ongoing: 'bg-blue-100 text-blue-700',
                          completed: 'bg-gray-100 text-gray-700',
                        };
                        const statusText: Record<string, string> = {
                          pending: '待审核',
                          approved: '已通过',
                          rejected: '已驳回',
                          ongoing: '进行中',
                          completed: '已结束',
                        };
                        return (
                          <tr key={perf.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 text-sm text-gray-900">{perf.date}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">{perf.type}</td>
                            <td className="px-6 py-4">
                              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[perf.status]}`}>
                                {statusText[perf.status]}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-600">{perf.startTime} - {perf.endTime}</td>
                            <td className="px-6 py-4 text-sm text-gray-600">-</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'profile' && (
              <div>
                <h2 className="font-serif font-bold text-xl mb-6">个人主页预览</h2>
                {currentArtist && (
                  <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-start gap-6 mb-6">
                      <img
                        src={currentArtist.avatar}
                        alt=""
                        className="w-24 h-24 rounded-2xl object-cover"
                      />
                      <div className="flex-1">
                        <h3 className="font-serif font-bold text-2xl mb-1">{currentArtist.name}</h3>
                        <p className="text-gray-500 mb-3">{currentArtist.type}</p>
                        <p className="text-sm text-gray-600 leading-relaxed">{currentArtist.description}</p>
                        <div className="flex flex-wrap gap-2 mt-4">
                          {currentArtist.tags.map((tag) => (
                            <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 text-sm rounded-full">
                              #{tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-6">
                      <h4 className="font-medium mb-4">表演视频</h4>
                      {currentArtist.videoThumbnails.length > 0 ? (
                        <div className="grid grid-cols-4 gap-3">
                          {currentArtist.videoThumbnails.map((thumb, i) => (
                            <img key={i} src={thumb} alt="" className="aspect-video rounded-lg object-cover" />
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-400 text-sm">还没有上传视频，上传视频增加曝光</p>
                      )}
                    </div>

                    <div className="mt-6">
                      <button
                        onClick={() => { setShowUploadModal(true); setUploadSuccess(false); setVideoTitle(''); setVideoFile(null); }}
                        className="w-full py-3 border border-dashed border-gray-300 rounded-xl text-gray-500 hover:border-primary-400 hover:text-primary-500 transition-colors flex items-center justify-center gap-2"
                      >
                        <Upload size={18} />
                        上传表演视频
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {activeTab === 'settings' && (
              <div>
                <h2 className="font-serif font-bold text-xl mb-6">账号设置</h2>
                <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">艺人名称</label>
                      <input
                        type="text"
                        defaultValue={currentArtist?.name}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">表演类型</label>
                      <input
                        type="text"
                        defaultValue={currentArtist?.type}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">个人简介</label>
                      <textarea
                        defaultValue={currentArtist?.description}
                        rows={4}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none resize-none"
                      />
                    </div>
                    <button className="btn-primary w-full">保存修改</button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {showApplyForm && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <ApplicationForm onSuccess={() => setShowApplyForm(false)} />
            <button
              onClick={() => setShowApplyForm(false)}
              className="mt-4 w-full py-3 text-gray-400 hover:text-gray-600 transition-colors"
            >
              关闭
            </button>
          </div>
        </div>
      )}

      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4" onClick={() => setShowUploadModal(false)}>
          <div className="bg-white rounded-2xl p-6 w-full max-w-md animate-fade-in" onClick={(e) => e.stopPropagation()}>
            {uploadSuccess ? (
              <div className="text-center py-6">
                <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                  <Check size={32} className="text-green-500" />
                </div>
                <h3 className="font-serif font-bold text-xl mb-2">上传成功！</h3>
                <p className="text-gray-500 text-sm">视频已发布到您的个人主页</p>
                <button
                  onClick={() => setShowUploadModal(false)}
                  className="mt-6 btn-primary w-full"
                >
                  完成
                </button>
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-serif font-bold text-xl">上传表演视频</h3>
                  <button
                    onClick={() => setShowUploadModal(false)}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">视频标题</label>
                    <input
                      type="text"
                      value={videoTitle}
                      onChange={(e) => setVideoTitle(e.target.value)}
                      placeholder="请输入视频标题"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:border-primary-500 focus:ring-2 focus:ring-primary-100 outline-none transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">选择视频</label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className={`w-full py-8 border-2 border-dashed rounded-xl flex flex-col items-center justify-center gap-2 transition-colors ${
                        videoFile
                          ? 'border-primary-400 bg-primary-50'
                          : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50'
                      }`}
                    >
                      <Upload size={32} className={videoFile ? 'text-primary-500' : 'text-gray-400'} />
                      {videoFile ? (
                        <>
                          <span className="text-sm font-medium text-primary-600">{videoFile.name}</span>
                          <span className="text-xs text-gray-400">{(videoFile.size / 1024 / 1024).toFixed(2)} MB</span>
                        </>
                      ) : (
                        <>
                          <span className="text-sm text-gray-600">点击选择视频文件</span>
                          <span className="text-xs text-gray-400">支持 MP4、MOV、AVI 格式</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowUploadModal(false)}
                    className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 hover:bg-gray-50 transition-colors font-medium"
                  >
                    取消
                  </button>
                  <button
                    onClick={() => {
                      if (videoTitle && videoFile) {
                        setUploadSuccess(true);
                      }
                    }}
                    disabled={!videoTitle || !videoFile}
                    className={`flex-1 py-2.5 rounded-xl font-medium transition-all ${
                      videoTitle && videoFile
                        ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:shadow-lg hover:shadow-primary-500/30'
                        : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    确认上传
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
