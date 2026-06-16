import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Map, Calendar, User, BarChart3, Shield, ChevronDown, Search, Menu, X, Coins, Heart, Bell, Gift, LogOut } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import type { UserRole } from '../../types';

const roleOptions: { value: UserRole; label: string; icon: typeof Map }[] = [
  { value: 'visitor', label: '游客', icon: Map },
  { value: 'citizen', label: '市民', icon: User },
  { value: 'artist', label: '艺人', icon: Calendar },
  { value: 'admin', label: '管理员', icon: Shield },
];

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { userRole, setUserRole, searchKeyword, setSearchKeyword, citizen } = useAppStore();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showCitizenMenu, setShowCitizenMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(searchKeyword);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchKeyword(searchInput);
    if (location.pathname !== '/schedule') {
      navigate('/schedule');
    }
  };

  const currentRole = roleOptions.find((r) => r.value === userRole);
  const RoleIcon = currentRole?.icon || Map;

  const navItems = [
    { path: '/', label: '地图', icon: Map },
    { path: '/schedule', label: '排期', icon: Calendar },
    { path: '/artist', label: '艺人中心', icon: User },
    { path: '/dashboard', label: '数据看板', icon: BarChart3 },
  ];

  if (userRole === 'admin') {
    navItems.push({ path: '/admin', label: '管理后台', icon: Shield });
  }

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/90 backdrop-blur-md border-b border-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center">
              <span className="text-white font-bold text-lg">艺</span>
            </div>
            <div>
              <h1 className="font-serif font-bold text-lg text-secondary-700">城市街头艺术</h1>
              <p className="text-xs text-gray-500">发现城市里的文化温度</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'bg-primary-50 text-primary-600'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-lg">
              <Search size={16} className="text-gray-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="搜索表演、艺人..."
                className="bg-transparent border-none outline-none text-sm w-40 placeholder-gray-400"
              />
            </form>

            {userRole === 'citizen' && (
              <>
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 bg-primary-50 rounded-lg border border-primary-100">
                  <Coins size={16} className="text-primary-500" />
                  <span className="text-sm font-bold text-primary-600">{citizen.flowerCoinBalance}</span>
                  <span className="text-xs text-primary-500">花币</span>
                </div>

                <div className="relative">
                  <button
                    onClick={() => { setShowCitizenMenu(!showCitizenMenu); setShowRoleMenu(false); }}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-gray-200 hover:bg-gray-50 transition-colors"
                  >
                    <img
                      src={citizen.avatar}
                      alt={citizen.name}
                      className="w-6 h-6 rounded-full object-cover"
                    />
                    <span className="hidden sm:block text-sm font-medium text-gray-700">{citizen.name}</span>
                    <ChevronDown size={14} className={`text-gray-400 transition-transform ${showCitizenMenu ? 'rotate-180' : ''}`} />
                  </button>

                  {showCitizenMenu && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-xl shadow-lg border border-gray-100 py-2 animate-fade-in z-50">
                      <div className="px-4 py-3 border-b border-gray-100">
                        <div className="flex items-center gap-3">
                          <img
                            src={citizen.avatar}
                            alt={citizen.name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div>
                            <div className="font-medium text-gray-900 text-sm">{citizen.name}</div>
                            <div className="flex items-center gap-1 text-xs text-primary-600 mt-0.5">
                              <Coins size={12} />
                              <span className="font-bold">{citizen.flowerCoinBalance}</span>
                              <span>花币</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <button
                        onClick={() => { navigate('/citizen'); setShowCitizenMenu(false); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <User size={16} className="text-gray-400" />
                        个人中心
                      </button>
                      <button
                        onClick={() => { navigate('/citizen'); setShowCitizenMenu(false); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Heart size={16} className="text-red-400" />
                        我的收藏
                        <span className="ml-auto text-xs text-gray-400">{citizen.favoriteCount}</span>
                      </button>
                      <button
                        onClick={() => { navigate('/citizen'); setShowCitizenMenu(false); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Bell size={16} className="text-blue-400" />
                        提醒中心
                      </button>
                      <button
                        onClick={() => { navigate('/citizen'); setShowCitizenMenu(false); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <Gift size={16} className="text-purple-400" />
                        打赏记录
                      </button>
                      <div className="border-t border-gray-100 my-1" />
                      <button
                        onClick={() => { navigate('/citizen'); setShowCitizenMenu(false); }}
                        className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-primary-600 hover:bg-primary-50 transition-colors"
                      >
                        <Coins size={16} />
                        充值花币
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}

            <div className="relative">
              <button
                onClick={() => { setShowRoleMenu(!showRoleMenu); setShowCitizenMenu(false); }}
                className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary-50 text-secondary-700 hover:bg-secondary-100 transition-colors"
              >
                <RoleIcon size={16} />
                <span className="text-sm font-medium">{currentRole?.label}</span>
                <ChevronDown size={14} className={`transition-transform ${showRoleMenu ? 'rotate-180' : ''}`} />
              </button>

              {showRoleMenu && (
                <div className="absolute right-0 mt-2 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-2 animate-fade-in z-50">
                  {roleOptions.map((role) => {
                    const Icon = role.icon;
                    return (
                      <button
                        key={role.value}
                        onClick={() => {
                          setUserRole(role.value);
                          setShowRoleMenu(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-2.5 text-sm transition-colors ${
                          userRole === role.value
                            ? 'bg-primary-50 text-primary-600'
                            : 'text-gray-700 hover:bg-gray-50'
                        }`}
                      >
                        <Icon size={16} />
                        {role.label}视角
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              className="md:hidden p-2 rounded-lg hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden py-4 border-t border-gray-100 animate-slide-up">
            <nav className="flex flex-col gap-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${
                      isActive
                        ? 'bg-primary-50 text-primary-600'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`}
                  >
                    <Icon size={18} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}
