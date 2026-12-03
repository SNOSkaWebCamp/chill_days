import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export const ErrorState: React.FC<ErrorStateProps> = ({
  title = 'Не удалось загрузить данные',
  message = 'Похоже, сервер временно недоступен или пропало соединение. Попробуйте обновить страницу.',
  onRetry,
}) => {
  return (
    <div className="w-full bg-[#E7E1D6] border border-[#7B4B4B]/40 rounded-xl p-8 flex flex-col items-center justify-center text-center">
      <div className="w-12 h-12 rounded-full bg-[#7B4B4B]/15 text-[#7B4B4B] flex items-center justify-center mb-3">
        <AlertCircle className="w-6 h-6" />
      </div>

      <h3 className="text-sm font-semibold text-neutral-900">{title}</h3>
      <p className="text-xs text-neutral-700 mt-1.5 max-w-md leading-relaxed">
        {message}
      </p>

      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-5 px-5 py-2 rounded-full bg-[#7B4B4B] hover:bg-[#683E3E] text-white text-xs font-medium inline-flex items-center gap-2 transition cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Повторить попытку
        </button>
      )}
    </div>
  );
};
