import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, X, AlertCircle, Plus } from 'lucide-react';
import { Header } from '../components/Header';
import { api } from '../api/client';

const SUGGESTED_FEFU_TAGS = ['БРС', 'общежитие', 'сессия', 'пересдача', 'ИМКТ', 'стипендия', 'кампус'];
const MAX_LENGTH = 2000;

export const CreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [questionText, setQuestionText] = useState('');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState<string[]>(['ДВФУ']);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const savedUsername = localStorage.getItem('username');

  const addTag = (raw: string) => {
    const cleaned = raw.trim().replace(/^#/, '');
    if (!cleaned) return;
    if (tags.length >= 6) {
      setError('Можно добавить не более 6 тегов.');
      return;
    }
    if (!tags.includes(cleaned)) {
      setTags([...tags, cleaned]);
    }
    setTagInput('');
    if (error) setError(null);
  };

  const handleTagKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagInput);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = questionText.trim();

    if (trimmed.length < 5) {
      setError('Вопрос слишком короткий (минимум 5 символов).');
      return;
    }
    if (trimmed.length > MAX_LENGTH) {
      setError(`Превышен лимит символов (${trimmed.length}/${MAX_LENGTH}).`);
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await api.createAndPublishArticle(trimmed, trimmed, tags);
      navigate('/');
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : 'Не удалось опубликовать. Проверьте, вошли ли вы в аккаунт.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#ECE2D0]">
      <Header
        showTabs={false}
        isAuth={Boolean(savedUsername)}
        username={savedUsername || 'Username'}
      />

      <main className="max-w-7xl mx-auto px-6 py-4 grid grid-cols-12 gap-6 items-start">
        <aside className="col-span-12 md:col-span-2 flex flex-col gap-6 pt-2">
          <h1 className="text-xs font-semibold text-neutral-900">Создание вопроса</h1>

          <div className="text-center md:text-left">
            <p className="text-xs font-semibold text-neutral-900 mb-1">Совет</p>
            <p className="text-[11px] leading-snug text-neutral-800">
              Укажите корпус, курс или название предмета — так студенты ДВФУ быстрее подскажут решение.
            </p>
          </div>
        </aside>
        <section className="col-span-12 md:col-span-7">
          <form
            onSubmit={handlePublish}
            className="bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-6 flex flex-col gap-5"
          >
            {!savedUsername && (
              <div className="p-3 rounded-lg bg-[#DFD2BE] border border-neutral-400 text-xs text-neutral-800 flex items-center justify-between">
                <span>Чтобы опубликовать вопрос, нужно войти в аккаунт.</span>
                <Link
                  to="/auth"
                  className="px-3 py-1 rounded-full bg-[#7B4B4B] text-white font-medium shrink-0"
                >
                  Войти
                </Link>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-lg bg-[#7B4B4B]/15 border border-[#7B4B4B] text-[#7B4B4B] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-xs font-medium text-neutral-800">Новый вопрос</label>
                <span
                  className={`text-[10px] ${
                    questionText.length > MAX_LENGTH ? 'text-[#7B4B4B] font-bold' : 'text-neutral-500'
                  }`}
                >
                  {questionText.length} / {MAX_LENGTH}
                </span>
              </div>
              <textarea
                rows={5}
                value={questionText}
                onChange={(e) => {
                  setQuestionText(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Например: Подскажите, где в корпусе A найти кабинет..."
                className="w-full p-3 rounded-lg bg-[#DFD2BE] border border-neutral-500 text-xs placeholder:text-neutral-600 focus:outline-none focus:border-[#7B4B4B] resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-neutral-800 mb-2">
                Теги (до 6 штук)
              </label>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Search className="w-3.5 h-3.5 text-neutral-600 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleTagKeyDown}
                    placeholder="Введите тег и нажмите Enter или +"
                    className="w-full h-8 pl-8 pr-3 rounded-lg bg-[#DFD2BE] border border-neutral-500 text-xs placeholder:text-neutral-600 focus:outline-none focus:border-[#7B4B4B]"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => addTag(tagInput)}
                  className="px-3 h-8 rounded-lg bg-[#DFD2BE] border border-neutral-500 hover:border-[#7B4B4B] text-xs inline-flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Добавить
                </button>
              </div>

              {/* Быстрые подсказки по темам ДВФУ */}
              <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
                <span className="text-[10px] text-neutral-600">Подсказки:</span>
                {SUGGESTED_FEFU_TAGS.filter((t) => !tags.includes(t)).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => addTag(t)}
                    className="px-2 py-0.5 rounded-full bg-[#DFD2BE]/80 hover:bg-[#7B4B4B]/20 text-[10px] text-neutral-800 cursor-pointer transition"
                  >
                    + #{t}
                  </button>
                ))}
              </div>

              {/* Выбранные теги */}
              <div className="flex flex-wrap gap-2 mt-3">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-neutral-900 text-white text-[11px] rounded"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="hover:text-red-300 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 mt-2">
              <button
                type="button"
                onClick={() => navigate('/')}
                className="px-5 py-2 rounded-full border border-neutral-500 text-neutral-800 hover:bg-neutral-300/50 text-xs transition cursor-pointer"
              >
                Отмена
              </button>
              <button
                type="submit"
                disabled={isSubmitting || !savedUsername}
                className="px-8 py-2 rounded-full bg-[#7B4B4B] hover:bg-[#683E3E] disabled:opacity-50 text-white text-xs font-medium transition cursor-pointer"
              >
                {isSubmitting ? 'Публикация...' : 'Опубликовать'}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};
