'use client';

import { useRef, useState, useEffect } from 'react';
import RichText from '@/components/RichText';

interface BoardMember {
  id?: string;
  name: string;
  title: string;
  description?: string;
  image?: string;
}

export default function BoardCarousel({ members }: { members: BoardMember[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(members.length > 3);
  const [isDragging, setIsDragging] = useState(false);

  const dragState = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
  });

  const totalPages = Math.max(1, Math.ceil(members.length / 3));

  const updateScrollState = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft < maxScroll - 4);

    if (maxScroll <= 0) {
      setActiveIndex(0);
      return;
    }
    const ratio = el.scrollLeft / maxScroll;
    setActiveIndex(Math.min(totalPages - 1, Math.round(ratio * (totalPages - 1))));
  };

  useEffect(() => {
    updateScrollState();
    const el = scrollRef.current;
    if (!el) return;

    el.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);
    return () => {
      el.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [totalPages]);

  const scrollToPage = (pageIndex: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const targetLeft = totalPages <= 1 ? 0 : (pageIndex / (totalPages - 1)) * maxScroll;
    el.scrollTo({ left: targetLeft, behavior: 'smooth' });
  };

  const scrollByStep = (direction: 'prev' | 'next') => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(280, el.clientWidth * 0.68);
    el.scrollBy({
      left: direction === 'next' ? step : -step,
      behavior: 'smooth',
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
    };
    setIsDragging(true);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragState.current.isDown) return;
    const el = scrollRef.current;
    if (!el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - dragState.current.startX) * 1.25;
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const stopDragging = () => {
    if (!dragState.current.isDown) return;
    dragState.current.isDown = false;
    setIsDragging(false);
  };

  return (
    <div>
      <div
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        className={`flex gap-5 md:gap-7 overflow-x-auto pb-4 select-none no-scrollbar ${
          isDragging ? 'cursor-grabbing' : 'cursor-grab snap-x snap-mandatory scroll-smooth'
        }`}
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {members.map((member) => (
          <div
            key={member.id || member.name}
            className="w-[78vw] sm:w-[44vw] lg:w-[calc(31%-14px)] flex-none snap-start group"
          >
            <div className="w-full aspect-[4/4.2] rounded-2xl bg-gradient-to-b from-[#ECE7DE] to-[#DFD8CB] mb-4 overflow-hidden relative flex items-center justify-center pointer-events-none">
              {member.image ? (
                <img
                  src={member.image}
                  alt={member.name}
                  draggable={false}
                  className="w-full h-full object-cover object-top group-hover:scale-[1.02] transition-transform duration-500"
                />
              ) : (
                <div className="flex flex-col items-center justify-center opacity-25">
                  <svg viewBox="0 0 120 120" fill="#786F5E" className="w-24 h-24">
                    <circle cx="60" cy="42" r="20" />
                    <ellipse cx="60" cy="96" rx="34" ry="24" />
                  </svg>
                </div>
              )}
            </div>

            <h4 className="font-semibold text-[#1C1A17] text-base md:text-lg tracking-tight mb-0.5">
              {member.name}
            </h4>
            <p className="text-[#8C857C] text-xs md:text-sm font-normal">
              {member.title}
            </p>
            {member.description && (
              <RichText
                html={member.description}
                className="text-[#6E685F] text-xs leading-relaxed mt-1.5 line-clamp-2"
              />
            )}
          </div>
        ))}
      </div>

      {/* Controls: Prev Arrow + Pagination Dots + Next Arrow */}
      <div className="flex items-center justify-center gap-4 mt-6 md:mt-8">
        <button
          type="button"
          onClick={() => scrollByStep('prev')}
          disabled={!canScrollLeft}
          aria-label="Previous members"
          className="w-9 h-9 rounded-full border border-[#DFD8CB] bg-white hover:border-[#968C78] text-[#1C1A17] flex items-center justify-center transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shadow-xs"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
            <path d="M15 18l-6-6 6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>

        {totalPages > 1 && (
          <div className="flex items-center gap-2">
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => scrollToPage(idx)}
                aria-label={`Slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  activeIndex === idx
                    ? 'w-2 bg-[#1C1A17]'
                    : 'w-2 bg-[#D6CFC3] hover:bg-[#968C78]'
                }`}
              />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => scrollByStep('next')}
          disabled={!canScrollRight}
          aria-label="Next members"
          className="w-9 h-9 rounded-full border border-[#DFD8CB] bg-white hover:border-[#968C78] text-[#1C1A17] flex items-center justify-center transition-all disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer shadow-xs"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
            <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </div>
    </div>
  );
}
