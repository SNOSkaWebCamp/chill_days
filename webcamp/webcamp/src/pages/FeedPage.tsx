import React, { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Header } from '../components/Header';
import { api, type BackendArticle } from '../api/client';
import { QuestionCardSkeleton } from '../components/Skeletons';
import { ErrorState } from '../components/ErrorState';
import { QuestionModal } from '../components/QuestionModal';

const DEFAULT_FEFU_INTERESTS = ['БРС', 'общежитие', 'сессия', 'ИМКТ', 'кампус'];
const FALLBACK_TAGS = ['БРС', 'общежитие', 'пересдача', 'стипендия', 'физкультура', 'LMS'];

export const FeedPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'for-you' | 'new' | 'popular'>('for-you');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTag, setSelectedTag] = useState('');
  const [tagSearchInput, setTagSearchInput] = useState('');
  const [feedFilter, setFeedFilter] = useState<'all' | 'unanswered' | 'topics'>('all');
  const [interests, setInterests] = useState<string[]>(DEFAULT_FEFU_INTERESTS);
  const [popularTags, setPopularTags] = useState<string[]>(FALLBACK_TAGS);
  const [newTag, setNewTag] = useState('');
  const [isAddingTag, setIsAddingTag] = useState(false);

  const [articles, setArticles] = useState<BackendArticle[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedArticleId, setSelectedArticleId] = useState<number | null>(null);

  const savedUsername = localStorage.getItem('username');

  const loadArticles = async (showSkeleton = true) => {
    if (showSkeleton) setIsLoading(true);
    setError(null);
    const startTime = Date.now();

    try {
      const filterParam = feedFilter === 'unanswered' ? 'unanswered' : 'all';
      const sortParam = activeTab === 'popular' ? 'popular' : 'new';
      const queryToSend = selectedTag || searchQuery.trim() || undefined;
      const data = await api.getArticles(queryToSend, filterParam, sortParam);

      // Минимальная пауза 250мс, чтобы скелетон не мерцал за 1 кадр
      const elapsed = Date.now() - startTime;
      if (showSkeleton && elapsed < 250) {
        await new Promise((r) => setTimeout(r, 250 - elapsed));
      }

      setArticles(Array.isArray(data?.articles) ? data.articles : []);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ошибка загрузки ленты');
    } finally {
      setIsLoading(false);
    }
  };


  useEffect(() => {
    api.getPopularTags().then((res) => {
      if (res.tags?.length) setPopularTags(res.tags);
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const delay = searchQuery ? 250 : 0;
    const timer = setTimeout(() => {
      loadArticles(true);
    }, delay);

    return () => clearTimeout(timer);
  }, [activeTab, searchQuery, selectedTag, feedFilter]);


  const handleAddInterest = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTag.trim().replace(/^#/, '');
    if (cleaned && !interests.includes(cleaned)) {
      setInterests([...interests, cleaned]);
    }
    setNewTag('');
    setIsAddingTag(false);
  };

  const toggleTag = (tag: string) => {
    setSelectedTag((prev) => (prev === tag ? '' : tag));
  };

  const handleCommentsChanged = (articleId: number, newCount: number) => {
    setArticles((prev) =>
      prev.map((a) => (a.id === articleId ? { ...a, answers_count: newCount } : a))
    );
  };

  const topDiscussions = [...articles]
    .sort((a, b) => (b.answers_count ?? 0) - (a.answers_count ?? 0))
    .slice(0, 3);

  return (
    <div className="min-h-screen bg-[#ECE2D0]">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          if (selectedTag) setSelectedTag('');
        }}
        isAuth={Boolean(savedUsername)}
        username={savedUsername || 'Username'}
      />

      <main className="max-w-7xl mx-auto px-6 py-4 grid grid-cols-12 gap-6 items-start">
        <aside className="col-span-12 md:col-span-2 flex flex-col gap-4">
          <button
            onClick={() => {
              setFeedFilter('all');
              setSelectedTag('');
              setSearchQuery('');
            }}
            className={`w-full py-1.5 px-3 rounded-full bg-[#7B4B4B] text-white text-xs flex items-center justify-center gap-1.5 cursor-pointer transition ${
              feedFilter === 'all' && !selectedTag ? 'font-bold ring-2 ring-[#7B4B4B]/40' : 'opacity-90 hover:opacity-100'
            }`}
          >
            <span>⌂</span> моя лента
          </button>

          <div className="flex flex-col gap-1.5 pl-2 text-xs text-neutral-800">
            <button
              onClick={() => setFeedFilter(feedFilter === 'unanswered' ? 'all' : 'unanswered')}
              className={`text-left flex items-center gap-1.5 cursor-pointer hover:text-[#7B4B4B] ${
                feedFilter === 'unanswered' ? 'font-bold text-[#7B4B4B]' : ''
              }`}
            >
              <span>{feedFilter === 'unanswered' ? '●' : '○'}</span> Без ответа
            </button>
            <button
              onClick={() => setFeedFilter(feedFilter === 'topics' ? 'all' : 'topics')}
              className={`text-left flex items-center gap-1.5 cursor-pointer hover:text-[#7B4B4B] ${
                feedFilter === 'topics' ? 'font-bold text-[#7B4B4B]' : ''
              }`}
            >
              <span>{feedFilter === 'topics' ? '●' : '○'}</span> Темы
            </button>
          </div>

          <div className="mt-4">
            <h3 className="text-xs font-semibold mb-2">Ваши интересы</h3>
            <ul className="flex flex-col gap-1 text-xs text-neutral-800">
              {interests.map((tag, idx) => (
                <li
                  key={idx}
                  onClick={() => toggleTag(tag)}
                  className={`truncate cursor-pointer hover:text-[#7B4B4B] ${
                    selectedTag === tag ? 'font-bold text-[#7B4B4B]' : ''
                  }`}
                >
                  #{tag}
                </li>
              ))}
            </ul>

            {isAddingTag ? (
              <form onSubmit={handleAddInterest} className="mt-2 flex items-center gap-1">
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="тег..."
                  className="w-full px-2 py-0.5 text-xs bg-[#E8E2D7] border border-neutral-400 rounded focus:outline-none"
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => {
                    setIsAddingTag(false);
                    setNewTag('');
                  }}
                  title="Отмена"
                  className="p-0.5 text-neutral-600 hover:text-[#7B4B4B] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </form>
            ) : (
              <button
                onClick={() => setIsAddingTag(true)}
                className="mt-2 text-xs text-neutral-700 hover:text-[#7B4B4B] underline cursor-pointer"
              >
                Добавить интересы
              </button>
            )}
          </div>
        </aside>
        <section className="col-span-12 md:col-span-7 flex flex-col gap-4">
{(feedFilter === 'topics' || selectedTag) && (
  <div className="bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-3 flex flex-col gap-2.5">
    <div className="flex items-center justify-between gap-2">
      <input
        type="text"
        value={tagSearchInput}
        onChange={(e) => setTagSearchInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && tagSearchInput.trim()) {
            setSelectedTag(tagSearchInput.trim().replace(/^#/, ''));
          }
        }}
        placeholder="Найти или ввести тег (например: БРС) и нажать Enter..."
        className="flex-1 h-7 px-3 rounded-full bg-[#DFD2BE] border border-neutral-500 text-xs placeholder:text-neutral-600 focus:outline-none focus:border-[#7B4B4B]"
      />
      {(selectedTag || tagSearchInput) && (
        <button
          onClick={() => {
            setSelectedTag('');
            setTagSearchInput('');
          }}
          className="text-[11px] text-[#7B4B4B] hover:underline flex items-center gap-0.5 cursor-pointer shrink-0"
        >
          <X className="w-3 h-3" /> Сбросить
        </button>
      )}
    </div>

    <div className="flex flex-wrap items-center gap-1.5">
      <span className="text-[11px] font-medium text-neutral-700 mr-1">Популярные теги:</span>
      {popularTags
        .filter((t) => t.toLowerCase().includes(tagSearchInput.toLowerCase().replace(/^#/, '')))
        .map((topic) => (
          <button
            key={topic}
            onClick={() => toggleTag(topic)}
            className={`px-2.5 py-1 rounded-full text-[11px] transition cursor-pointer ${
              selectedTag === topic
                ? 'bg-[#7B4B4B] text-white font-medium'
                : 'bg-[#DFD2BE] text-neutral-800 hover:bg-[#7B4B4B]/20'
            }`}
          >
            #{topic}
          </button>
        ))}
    </div>
  </div>
)}


          {isLoading ? (
            <>
              <QuestionCardSkeleton />
              <QuestionCardSkeleton />
              <QuestionCardSkeleton />
            </>
          ) : error ? (
            <ErrorState message={error} onRetry={() => loadArticles(true)} />
          ) : articles.length === 0 ? (
            <div className="w-full bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-8 text-center text-xs text-neutral-700">
              По этому фильтру вопросов пока нет.
            </div>
          ) : (
            articles.map((item) => (
              <article
                key={item.id}
                onClick={() => setSelectedArticleId(item.id)}
                className="w-full min-h-[110px] bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-4 hover:border-[#7B4B4B] transition cursor-pointer flex flex-col justify-between"
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#7B4B4B] text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {(item.author_name || 'A').slice(0, 1).toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-medium text-neutral-700">{item.author_name || 'Студент ДВФУ'}</p>
                      {item.created_at && <span className="text-[10px] text-neutral-500">{item.created_at}</span>}
                    </div>
                    <h2 className="text-sm font-medium text-neutral-900 mt-0.5">{item.title}</h2>
                    {item.tags && (
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {item.tags.split(',').map((t, i) => {
                          const clean = t.trim();
                          if (!clean) return null;
                          return (
                            <button
                              key={i}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleTag(clean);
                              }}
                              className={`px-2 py-0.5 rounded text-[10px] transition cursor-pointer ${
                                selectedTag === clean
                                  ? 'bg-[#7B4B4B] text-white'
                                  : 'bg-[#DFD2BE] text-neutral-700 hover:bg-[#7B4B4B]/20'
                              }`}
                            >
                              #{clean}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex justify-end mt-2 pt-2 border-t border-neutral-400/30">
                  <span className="text-[11px] font-medium text-[#7B4B4B]">Ответов: {item.answers_count ?? 0}</span>
                </div>
              </article>
            ))
          )}
        </section>

        <aside className="col-span-12 md:col-span-3 flex flex-col gap-4">
          <div className="w-full bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-4">
            <h3 className="text-xs font-semibold text-neutral-900 mb-3">Самое обсуждаемое</h3>
            {topDiscussions.length === 0 ? (
              <p className="text-[11px] text-neutral-600">Пока нет активных обсуждений.</p>
            ) : (
              <ul className="flex flex-col gap-2.5">
                {topDiscussions.map((art) => (
                  <li
                    key={art.id}
                    onClick={() => setSelectedArticleId(art.id)}
                    className="p-2 rounded-lg bg-[#DFD2BE]/70 hover:bg-[#DFD2BE] cursor-pointer transition"
                  >
                    <p className="text-xs font-medium text-neutral-900 line-clamp-2">{art.title}</p>
                    <span className="text-[10px] text-[#7B4B4B] mt-1 block">Ответов: {art.answers_count ?? 0}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="w-full bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-4">
            <h3 className="text-xs font-semibold text-neutral-900 mb-2">Популярные теги</h3>
            <div className="flex flex-wrap gap-1.5">
              {popularTags.map((topic) => (
                <button
                  key={topic}
                  onClick={() => toggleTag(topic)}
                  className={`px-2.5 py-1 rounded-full text-[11px] transition cursor-pointer ${
                    selectedTag === topic ? 'bg-[#7B4B4B] text-white' : 'bg-[#DFD2BE] text-neutral-800 hover:bg-[#7B4B4B]/20'
                  }`}
                >
                  #{topic}
                </button>
              ))}
            </div>
          </div>
        </aside>
      </main>

      {selectedArticleId && (
        <QuestionModal
          articleId={selectedArticleId}
          currentUsername={savedUsername}
          onClose={() => setSelectedArticleId(null)}
          onDeleted={() => loadArticles(false)}
          onCommentsChanged={(count) => handleCommentsChanged(selectedArticleId, count)}
        />
      )}
    </div>
  );
};
