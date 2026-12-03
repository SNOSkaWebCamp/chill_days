import React, { useState, useEffect } from 'react';
import { X, Send, Trash2 } from 'lucide-react';
import { api, type BackendArticle, type BackendComment } from '../api/client';

interface QuestionModalProps {
  articleId: number;
  currentUsername: string | null;
  onClose: () => void;
  onDeleted: () => void;
  onCommentsChanged: (newCount: number) => void;
}

export const QuestionModal: React.FC<QuestionModalProps> = ({
  articleId,
  currentUsername,
  onClose,
  onDeleted,
  onCommentsChanged,
}) => {
  const [article, setArticle] = useState<BackendArticle | null>(null);
  const [comments, setComments] = useState<BackendComment[]>([]);
  const [replyText, setReplyText] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    api
      .getArticleById(articleId)
      .then((data) => {
        setArticle(data.article);
        setComments(data.comments);
      })
      .catch((err) => setError(err.message))
      .finally(() => setIsLoading(false));
  }, [articleId]);

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    setIsSending(true);
    setError(null);

    try {
      const res = await api.addComment(articleId, replyText.trim());
      const updated = [...comments, res.comment];
      setComments(updated);
      onCommentsChanged(updated.length);
      setReplyText('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Войдите в аккаунт, чтобы ответить');
    } finally {
      setIsSending(false);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    try {
      await api.deleteComment(articleId, commentId);
      const updated = comments.filter((c) => c.id !== commentId);
      setComments(updated);
      onCommentsChanged(updated.length);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Не удалось удалить ответ');
    }
  };

  const handleDeleteArticle = async () => {
    if (!confirm('Удалить этот вопрос?')) return;
    try {
      await api.deleteArticle(articleId);
      onDeleted();
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ошибка удаления');
    }
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[85vh] bg-[#ECE2D0] border border-neutral-500 rounded-2xl p-6 flex flex-col gap-4 overflow-hidden shadow-xl"
      >
        <div className="flex items-center justify-between border-b border-neutral-400/60 pb-3">
          <span className="text-xs font-semibold text-neutral-700">Обсуждение вопроса</span>
          <div className="flex items-center gap-3">
            {article && currentUsername === article.author_name && (
              <button onClick={handleDeleteArticle} className="text-xs text-[#7B4B4B] hover:underline flex items-center gap-1 cursor-pointer">
                <Trash2 className="w-3.5 h-3.5" /> Удалить
              </button>
            )}
            <button onClick={onClose} className="text-neutral-700 hover:text-black cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {isLoading ? (
          <div className="py-12 text-center text-xs text-neutral-600">Загрузка обсуждения...</div>
        ) : article ? (
          <>
            <div className="bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-1.5">
                <div className="w-6 h-6 rounded-full bg-[#7B4B4B] text-white text-[10px] font-bold flex items-center justify-center">
                  {article.author_name.slice(0, 1).toUpperCase()}
                </div>
                <span className="text-xs font-medium text-neutral-800">{article.author_name}</span>
                {article.created_at && <span className="text-[10px] text-neutral-500">• {article.created_at}</span>}
              </div>
              <p className="text-sm text-neutral-900 whitespace-pre-wrap">{article.title}</p>
              {article.tags && <p className="text-[11px] text-[#7B4B4B] mt-2">Теги: {article.tags}</p>}
            </div>

            <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-1">
              <h4 className="text-xs font-semibold text-neutral-800">Ответы ({comments.length})</h4>
              {comments.length === 0 ? (
                <p className="text-xs text-neutral-600 py-4 text-center">Ответов пока нет — станьте первым!</p>
              ) : (
                comments.map((c) => (
                  <div key={c.id} className="bg-[#DFD2BE] border border-neutral-400/60 rounded-lg p-3 text-xs">
                    <div className="flex justify-between items-center text-[11px] text-neutral-600 mb-1">
                      <span className="font-semibold text-neutral-800">{c.author_name}</span>
                      <div className="flex items-center gap-2">
                        <span>{c.created_at}</span>
                        {currentUsername === c.author_name && (
                          <button
                            onClick={() => handleDeleteComment(c.id)}
                            title="Удалить ответ"
                            className="text-neutral-500 hover:text-[#7B4B4B] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <p className="text-neutral-900 whitespace-pre-wrap">{c.text}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendReply} className="pt-2 border-t border-neutral-400/60">
              {error && <p className="text-xs text-[#7B4B4B] mb-2">{error}</p>}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Написать ответ..."
                  className="flex-1 h-9 px-3 rounded-full bg-[#DFD2BE] border border-neutral-500 text-xs focus:outline-none focus:border-[#7B4B4B]"
                />
                <button
                  type="submit"
                  disabled={isSending || !replyText.trim()}
                  className="px-4 h-9 rounded-full bg-[#7B4B4B] hover:bg-[#683E3E] disabled:opacity-50 text-white text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Ответить
                </button>
              </div>
            </form>
          </>
        ) : null}
      </div>
    </div>
  );
};
