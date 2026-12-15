'use client';

import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { getImageUrl } from '@/lib/utils';

interface ProductGalleryProps {
  primaryImage: string;
  galleryImages: string[];
}

export const ProductGallery = ({
  primaryImage,
  galleryImages,
}: ProductGalleryProps) => {
  const allImages = useMemo(() => {
    const raw = [primaryImage, ...galleryImages].filter(Boolean);
    const unique = Array.from(new Set(raw));
    return unique.map((img) => getImageUrl(img));
  }, [primaryImage, galleryImages]);

  const [activeImage, setActiveImage] = useState(allImages[0]);

  useEffect(() => {
    setActiveImage(allImages[0]);
  }, [allImages]);

  return (
    <div className="flex flex-col gap-3">
      {/* Main Image Container */}
      <div className="relative group overflow-hidden rounded-2xl bg-surface-container-low aspect-square max-h-[420px] w-full shadow-sm">
        <Image
          src={activeImage}
          alt="Product Image"
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          priority
        />
      </div>

      {/* Thumbnails */}
      {allImages.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide">
          {allImages.map((img, idx) => (
            <button
              type="button"
              key={img}
              onClick={() => setActiveImage(img)}
              className={`relative w-16 h-16 flex-shrink-0 rounded-xl overflow-hidden bg-surface-container-low transition-all duration-300 ${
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
      )}
    </div>
  );
};
