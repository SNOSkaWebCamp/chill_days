import React from 'react';

export const QuestionCardSkeleton: React.FC = () => {
  return (
    <div className="w-full min-h-[110px] bg-[#E7E1D6] border border-neutral-400/70 rounded-xl p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-full bg-[#D5C9B6] shrink-0 mt-0.5" />

        <div className="flex-1 flex flex-col gap-2.5 pt-1">
          <div className="h-2.5 w-24 bg-[#D5C9B6] rounded" />
          <div className="h-3.5 w-3/4 bg-[#D5C9B6] rounded" />
          <div className="h-3.5 w-1/2 bg-[#D5C9B6] rounded" />
        </div>
      </div>
    </div>
  );
};

export const ProfileSkeleton: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-12 gap-8 items-start animate-pulse">
      <aside className="col-span-12 md:col-span-3 flex flex-col items-center md:items-start">
        <div className="w-44 h-44 rounded-full bg-[#D5C9B6]" />
        <div className="mt-6 w-full flex flex-col gap-2">
          <div className="h-3 w-20 bg-[#D5C9B6] rounded" />
          <div className="h-2.5 w-full bg-[#D5C9B6] rounded" />
          <div className="h-2.5 w-5/6 bg-[#D5C9B6] rounded" />
          <div className="h-2.5 w-2/3 bg-[#D5C9B6] rounded" />
        </div>
      </aside>

      <section className="col-span-12 md:col-span-7 flex flex-col gap-4">
        <div className="mb-2 flex flex-col gap-2">
          <div className="h-3.5 w-32 bg-[#D5C9B6] rounded" />
          <div className="h-3 w-64 bg-[#D5C9B6] rounded" />
        </div>
        <QuestionCardSkeleton />
        <QuestionCardSkeleton />
        <QuestionCardSkeleton />
      </section>
    </div>
  );
};
