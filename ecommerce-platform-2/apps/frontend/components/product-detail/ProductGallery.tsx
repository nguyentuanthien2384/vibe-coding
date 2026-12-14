'use client';

import { useState } from 'react';
import Image from 'next/image';
import { getImageUrl } from '@/lib/utils';

interface ProductGalleryProps {
  primaryImage: string;
  galleryImages: string[];
}

export const ProductGallery = ({ primaryImage, galleryImages }: ProductGalleryProps) => {
  const allImages = [primaryImage, ...galleryImages].map(img => getImageUrl(img));
  const [activeImage, setActiveImage] = useState(allImages[0]);

  return (
    <div className="flex flex-col gap-6">
      {/* Main Image Container */}
      <div className="relative group overflow-hidden rounded-[2rem] bg-surface-container-low aspect-square shadow-sm">
        <Image
          src={activeImage}
          alt="Product Image"
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          priority
        />
        {/* Floating Badge from Mockup */}
        <div className="absolute top-6 left-6">
          <span className="bg-[#ae0010] text-white px-4 py-1.5 rounded-full text-[10px] font-black tracking-widest uppercase shadow-lg z-10">
            Special Edition
          </span>
        </div>
      </div>

      {/* Thumbnails */}
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {allImages.map((img, idx) => (
          <button
            key={idx}
            onClick={() => setActiveImage(img)}
            className={`relative w-24 h-24 flex-shrink-0 rounded-2xl overflow-hidden bg-surface-container-low transition-all duration-300 ${
              activeImage === img 
                ? 'border-2 border-secondary scale-95 shadow-md' 
                : 'grayscale hover:grayscale-0 hover:scale-105 opacity-70 hover:opacity-100'
            }`}
          >
            <Image
              src={img}
              alt={`Thumbnail ${idx + 1}`}
              fill
              className="object-cover"
            />
          </button>
        ))}
      </div>
    </div>
  );
};
