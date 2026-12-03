import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pencil, Check, X, LogOut } from 'lucide-react';
import { Header } from '../components/Header';
import {
  api,
  type BackendUser,
  type BackendArticle,
  type BackendComment,
} from '../api/client';
import { ProfileSkeleton } from '../components/Skeletons';
import { ErrorState } from '../components/ErrorState';
import { QuestionModal } from '../components/QuestionModal';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<BackendUser | null>(null);
  const [myArticles, setMyArticles] = useState<BackendArticle[]>([]);
  const [myComments, setMyComments] = useState<BackendComment[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Редактирование статуса и описания
  const [isEditing, setIsEditing] = useState(false);
  const [statusInput, setStatusInput] = useState('');
  const [bioInput, setBioInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Вкладки и модалка
  const [activeList, setActiveList] = useState<'questions' | 'answers'>('questions');
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(null);

  const loadProfile = async () => {
    setIsLoading(true);
    setError(null);
    const start = Date.now();

    try {
      const [meData, activityData] = await Promise.all([
        api.getMe(),
        api.getMyArticles(),
      ]);
      const elapsed = Date.now() - start;
      if (elapsed < 250) await new Promise((r) => setTimeout(r, 250 - elapsed));

      setUser(meData);
      setStatusInput(meData.status || '');
      setBioInput(meData.bio || '');
      setMyArticles(activityData.articles || []);
      setMyComments(activityData.comments || []);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Вы не авторизованы. Войдите в аккаунт.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setIsSaving(true);
    try {
      await api.updateMe(statusInput, bioInput);
      setUser({
        ...user,
        status: statusInput.trim() || 'Новичок на форуме',
        bio: bioInput.trim(),
      });
      setIsEditing(false);
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogout = async () => {
    await api.logout().catch(() => {});
    localStorage.removeItem('username');
    navigate('/auth');
  };

  return (
    <div className="min-h-screen bg-[#ECE2D0]">
      <Header
        showTabs={false}
        isAuth={Boolean(user)}
        username={user?.username}
      />

      {isLoading ? (
        <ProfileSkeleton />
      ) : error || !user ? (
        <div className="max-w-3xl mx-auto px-6 py-8">
          <ErrorState
            title="Доступ к профилю ограничен"
            message={error || 'Пожалуйста, войдите в аккаунт'}
            onRetry={() => navigate('/auth')}
          />
        </div>
      ) : (
        <main className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-12 gap-8 items-start">
          {/* Левая колонка: аватар, описание и выход */}
          <aside className="col-span-12 md:col-span-3 flex flex-col items-center md:items-start">
            <div className="w-40 h-40 rounded-full bg-[#7B4B4B] text-[#ECE2D0] flex items-center justify-center text-5xl font-bold shadow-sm select-none">
              {user.username.slice(0, 1).toUpperCase()}
            </div>

            <div className="mt-6 w-full">
              <div className="flex items-center justify-between mb-2">
                <h2 className="text-xs font-semibold text-neutral-900">О себе</h2>
                {!isEditing && (
                  <button
                    onClick={() => setIsEditing(true)}
                    className="text-[11px] text-[#7B4B4B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Pencil className="w-3 h-3" /> Изменить
                  </button>
                )}
              </div>

              {isEditing ? (
                <form onSubmit={handleSaveProfile} className="flex flex-col gap-2.5">
                  <div>
                    <label className="block text-[10px] text-neutral-600 mb-1">
                      Статус (курс, школа, корпус)
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={statusInput}
                      onChange={(e) => setStatusInput(e.target.value)}
                      placeholder="Например: 1 курс, ИМКТ, корпус 1.8"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[#DFD2BE] border border-neutral-500 text-xs focus:outline-none focus:border-[#7B4B4B]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] text-neutral-600 mb-1">Описание</label>
                    <textarea
                      rows={4}
                      maxLength={500}
                      value={bioInput}
                      onChange={(e) => setBioInput(e.target.value)}
                      placeholder="В чём разбираетесь и с чем можете помочь..."
                      className="w-full p-2.5 rounded-lg bg-[#DFD2BE] border border-neutral-500 text-xs focus:outline-none focus:border-[#7B4B4B] resize-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="submit"
                      disabled={isSaving}
                      className="flex-1 py-1.5 rounded-full bg-[#7B4B4B] text-white text-xs inline-flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" /> Сохранить
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-3 py-1.5 rounded-full border border-neutral-500 text-xs inline-flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>
              ) : (
                <p className="text-xs leading-relaxed text-neutral-800 whitespace-pre-wrap break-words">
                  {user.bio || 'Расскажите немного о себе: на каком вы курсе и по каким предметам можете подсказать.'}
                </p>
              )}

              <button
                onClick={handleLogout}
                className="mt-6 px-4 py-1.5 rounded-full border border-[#7B4B4B] text-[#7B4B4B] hover:bg-[#7B4B4B] hover:text-white text-xs inline-flex items-center gap-1.5 transition cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Выйти из аккаунта
              </button>
            </div>
          </aside>
          {/* Центральная часть: Имя, Статус, Мои вопросы и ответы */}
          <section className="col-span-12 md:col-span-8 flex flex-col gap-4">
            <div className="bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-5 flex items-center justify-between">
              <div>
                <h1 className="text-base font-bold text-neutral-900">{user.username}</h1>
                <p className="text-xs text-neutral-700 mt-1">
                  Статус: <span className="font-medium text-neutral-900">{user.status || 'в сети'}</span>
                </p>
              </div>
              <div className="flex gap-4 text-center">
                <div className="px-3 py-1.5 rounded-lg bg-[#DFD2BE]">
                  <p className="text-sm font-bold text-[#7B4B4B]">{myArticles.length}</p>
                  <p className="text-[10px] text-neutral-700">вопросов</p>
                </div>
                <div className="px-3 py-1.5 rounded-lg bg-[#DFD2BE]">
                  <p className="text-sm font-bold text-[#7B4B4B]">{myComments.length}</p>
                  <p className="text-[10px] text-neutral-700">ответов</p>
                </div>
              </div>
            </div>

            {/* Переключатель Мои вопросы / Мои ответы */}
            <div className="flex gap-2">
              <button
                onClick={() => setActiveList('questions')}
                className={`px-4 py-1.5 rounded-full text-xs transition cursor-pointer ${
                  activeList === 'questions'
                    ? 'bg-[#7B4B4B] text-white font-semibold'
                    : 'bg-[#E7E1D6] text-neutral-800 hover:bg-[#DFD2BE]'
                }`}
              >
                Мои вопросы ({myArticles.length})
              </button>
              <button
                onClick={() => setActiveList('answers')}
                className={`px-4 py-1.5 rounded-full text-xs transition cursor-pointer ${
                  activeList === 'answers'
                    ? 'bg-[#7B4B4B] text-white font-semibold'
                    : 'bg-[#E7E1D6] text-neutral-800 hover:bg-[#DFD2BE]'
                }`}
              >
                Мои ответы ({myComments.length})
              </button>
            </div>

            {/* Список */}
            {activeList === 'questions' ? (
              myArticles.length === 0 ? (
                <div className="bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-8 text-center text-xs text-neutral-600">
                  Вы ещё не задали ни одного вопроса.
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {myArticles.map((art) => (
                    <div
                      key={art.id}
                      onClick={() => setSelectedArticleId(art.id)}
                      className="bg-[#E7E1D6] border border-neutral-400/70 hover:border-[#7B4B4B] rounded-xl p-4 cursor-pointer transition"
                    >
                      <div className="flex justify-between items-center text-[10px] text-neutral-500 mb-1">
                        <span>{art.created_at || 'Недавно'}</span>
                        <span className="text-[#7B4B4B] font-medium">Нажмите, чтобы открыть</span>
                      </div>
                      <p className="text-sm font-medium text-neutral-900">{art.title}</p>
                      {art.tags && (
                        <p className="text-[11px] text-neutral-600 mt-1.5">Теги: {art.tags}</p>
                      )}
                    </div>
                  ))}
                </div>
              )
            ) : myComments.length === 0 ? (
              <div className="bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-8 text-center text-xs text-neutral-600">
                Вы ещё не оставляли ответов.
              </div>
            ) : (
              <div className="flex flex-col gap-3">
                {myComments.map((c) => (
                  <div
                    key={c.id}
                    onClick={() => setSelectedArticleId(c.article_id)}
                    className="bg-[#E7E1D6] border border-neutral-400/70 hover:border-[#7B4B4B] rounded-xl p-4 cursor-pointer transition"
                  >
                    <div className="flex justify-between items-center text-[10px] text-neutral-500 mb-1">
                      <span>Ответ от {c.created_at}</span>
                      <span className="text-[#7B4B4B] font-medium">Перейти к вопросу →</span>
                    </div>
                    <p className="text-xs text-neutral-900 whitespace-pre-wrap">{c.text}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </main>
      )}

      {selectedArticleId && user && (
        <QuestionModal
          articleId={selectedArticleId}
          currentUsername={user.username}
          onClose={() => setSelectedArticleId(null)}
          onDeleted={loadProfile}
          onCommentsChanged={loadProfile}
        />
      )}
    </div>
  );
};
