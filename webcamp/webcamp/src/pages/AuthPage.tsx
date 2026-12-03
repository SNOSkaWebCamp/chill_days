import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { api } from '../api/client';

export const AuthPage: React.FC = () => {
  const navigate = useNavigate();
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    try {
      if (isRegister) {
        await api.register(username, password);
      }
      const userData = await api.login(username, password);
      localStorage.setItem('username', userData.username);
      navigate('/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Ошибка авторизации');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full grid grid-cols-1 md:grid-cols-2">
      <div className="relative bg-[#E2E2E2] overflow-hidden flex items-center justify-center p-8 min-h-[260px]">
        {['?', '?!', '#', '...', '?', '✦', '?', '∑'].map((symbol, i) => (
          <span
            key={i}
            style={{
              top: `${12 + ((i * 19) % 75)}%`,
              left: `${10 + ((i * 23) % 80)}%`,
              animation: `floatSymbol ${3 + (i % 3)}s ease-in-out infinite`,
              animationDelay: `${i * 0.4}s`,
            }}
            className="absolute text-2xl md:text-4xl font-bold text-neutral-400/70 select-none pointer-events-none"
          >
            {symbol}
          </span>
        ))}
        <p className="relative z-10 text-xs text-neutral-600 text-center max-w-xs">
          Форум вопросов и ответов
        </p>
      </div>

      <div className="bg-[#ECE2D0] flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-xs flex flex-col items-center">
          <div className="w-24 h-24 rounded-full bg-black mb-8" />

          <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
            {error && (
              <div className="p-2.5 rounded-lg bg-[#7B4B4B]/15 border border-[#7B4B4B] text-[#7B4B4B] text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block text-xs text-neutral-800 mb-1">Username</label>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full h-8 px-3 rounded-lg bg-[#DFD2BE] border border-neutral-500 text-xs focus:outline-none focus:border-[#7B4B4B]"
              />
            </div>

            <div>
              <label className="block text-xs text-neutral-800 mb-1">Password</label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-8 px-3 rounded-lg bg-[#DFD2BE] border border-neutral-500 text-xs focus:outline-none focus:border-[#7B4B4B]"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-2 w-40 mx-auto py-1.5 rounded-full bg-[#7B4B4B] hover:bg-[#683E3E] disabled:opacity-50 text-white text-xs font-medium transition cursor-pointer"
            >
              {isLoading ? 'Загрузка...' : isRegister ? 'Зарегистрироваться' : 'Войти'}
            </button>
          </form>

          <div className="mt-6 text-center text-[11px] text-neutral-800">
            <p>{isRegister ? 'Уже есть аккаунт?' : 'Новый на нашем сайте?'}</p>
            <button
              type="button"
              onClick={() => {
                setIsRegister(!isRegister);
                setError(null);
              }}
              className="font-semibold hover:text-[#7B4B4B] underline mt-0.5 cursor-pointer"
            >
              {isRegister ? 'Войти' : 'Регистрация'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
