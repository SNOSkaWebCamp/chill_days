import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

interface HeaderProps {
  activeTab?: 'for-you' | 'new' | 'popular';
  onTabChange?: (tab: 'for-you' | 'new' | 'popular') => void;
  searchQuery?: string;
  onSearchChange?: (q: string) => void;
  showTabs?: boolean;
  isAuth?: boolean;
  username?: string;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab = 'for-you',
  onTabChange,
  searchQuery = '',
  onSearchChange,
  showTabs = true,
  isAuth = true,
  username = 'Username',
}) => {
  const navigate = useNavigate();

  return (
    <header className="w-full pt-4 px-6 pb-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Логотип fefuquester */}
        <Link
          to="/"
          className="flex items-center gap-2.5 group shrink-0 select-none"
        >
          <div className="w-9 h-9 rounded-xl bg-[#7B4B4B] text-[#ECE2D0] flex items-center justify-center font-bold text-base shadow-sm group-hover:bg-[#683E3E] transition">
            FQ
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-base font-extrabold tracking-tight text-neutral-900">
              fefu<span className="text-[#7B4B4B]">quester</span>
            </span>
            <span className="text-[10px] text-neutral-600 mt-0.5">
              помощь по ДВФУ
            </span>
          </div>
        </Link>

        {/* Поиск */}
        <div className="flex-1 max-w-xl relative">
          <Search className="w-3.5 h-3.5 text-neutral-600 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange?.(e.target.value)}
            placeholder="Поиск вопросов по БРС, общежитию, предметам..."
            className="w-full h-8 pl-8 pr-4 rounded-full bg-[#DFD2BE] border border-neutral-500 text-xs placeholder:text-neutral-600 focus:outline-none focus:border-[#7B4B4B]"
          />
        </div>

        {/* Правые кнопки */}
        <div className="flex items-center gap-6 shrink-0">
          <button
            onClick={() => navigate('/create')}
            className="px-4 py-1.5 rounded-full bg-[#7B4B4B] hover:bg-[#683E3E] text-white text-xs font-medium transition cursor-pointer"
          >
            + задать вопрос
          </button>

          {isAuth ? (
            <Link to="/profile" className="flex flex-col items-center group">
              <div className="w-7 h-7 rounded-full bg-[#7B4B4B] text-white text-xs font-bold flex items-center justify-center group-hover:ring-2 ring-[#7B4B4B]/50 transition">
                {username.slice(0, 1).toUpperCase()}
              </div>
              <span className="text-[11px] text-neutral-800 mt-0.5">{username}</span>
            </Link>
          ) : (
            <Link
              to="/auth"
              className="text-xs font-medium text-neutral-800 hover:text-[#7B4B4B]"
            >
              Войти
            </Link>
          )}
        </div>
      </div>

      {/* Вкладки */}
      {showTabs && (
        <div className="max-w-xl mx-auto mt-4 flex items-center justify-between gap-4">
          {[
            { id: 'for-you', label: 'Для вас' },
            { id: 'new', label: 'Новое' },
            { id: 'popular', label: 'Популярное' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => onTabChange?.(tab.id as 'for-you' | 'new' | 'popular')}
              className={`flex-1 py-1.5 rounded-full text-xs text-white transition cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-[#7B4B4B] font-bold shadow-sm'
                  : 'bg-[#7B4B4B]/80 hover:bg-[#7B4B4B]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
};
