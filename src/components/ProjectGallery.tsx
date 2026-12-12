'use client';

import { useState } from 'react';

interface GalleryItem {
  image: string;
  caption?: string;
}

export default function ProjectGallery({
  items,
  projectTitle,
}: {
  items: GalleryItem[];
  projectTitle: string;
}) {
  const [selected, setSelected] = useState<GalleryItem | null>(null);

  if (!items || items.length === 0) return null;

  return (
    <>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
        {items.map((item, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setSelected(item)}
            className={`group text-left bg-white border border-[#E8E2D7] hover:border-[#968C78] rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col ${
              idx === 0 ? 'md:col-span-2 lg:col-span-2' : ''
            }`}
          >
            <div className="relative w-full aspect-[16/9] bg-[#F3EFE7] overflow-hidden">
              <img
                src={item.image}
                alt={item.caption || `${projectTitle} visual ${idx + 1}`}
                className="w-full h-full object-cover object-center group-hover:scale-[1.02] transition-transform duration-500"
              />
              <span className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm text-[#1C1A17] text-[10px] font-bold tracking-widest uppercase px-3 py-1 rounded-full border border-[#E8E2D7] opacity-0 group-hover:opacity-100 transition-opacity">
                EXPAND ↗
              </span>
            </div>
            {item.caption && (
              <div className="p-4 border-t border-[#F0EAE0] bg-white">
                <p className="text-xs md:text-[13px] font-medium text-[#52525B] leading-snug">
                  {item.caption}
                </p>
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Lightbox Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
          onClick={() => setSelected(null)}
        >
          <div
            className="relative max-w-6xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl border border-[#E8E2D7]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E8E2D7] bg-[#FAF8F5]">
              <p className="text-xs md:text-sm font-semibold text-[#1C1A17] truncate pr-4">
                {selected.caption || projectTitle}
              </p>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-3 py-1 rounded-full bg-[#1C1A17] text-white text-[10px] font-bold tracking-widest uppercase hover:bg-[#3F3F46] transition-colors cursor-pointer shrink-0"
              >
                CLOSE ✕
              </button>
            </div>
            <div className="bg-[#18181B] flex items-center justify-center max-h-[82vh] overflow-auto">
              <img
                src={selected.image}
                alt={selected.caption || projectTitle}
                className="w-full h-auto max-h-[82vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
