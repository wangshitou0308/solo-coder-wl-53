import AdminPanel from '../components/Admin/AdminPanel';
import { useAppStore } from '../store/useAppStore';
import { Shield } from 'lucide-react';

export default function AdminPage() {
  const { userRole } = useAppStore();

  if (userRole !== 'admin') {
    return (
      <div className="pt-16 min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-20 h-20 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
            <Shield size={36} className="text-gray-300" />
          </div>
          <h2 className="text-xl font-semibold text-gray-700 mb-2">管理员专属页面</h2>
          <p className="text-gray-500 mb-6">请在右上角切换角色为管理员以使用此功能</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pt-16 min-h-screen bg-gray-50">
      <AdminPanel />
    </div>
  );
}
