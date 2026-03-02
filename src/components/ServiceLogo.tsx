import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ServiceLogoProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackText?: string;
}

// Predefined colors for fallback avatars to ensure good contrast with white text
const FALLBACK_COLORS = [
  'bg-red-500',
  'bg-orange-500',
  'bg-amber-500',
  'bg-yellow-500',
  'bg-lime-500',
  'bg-green-500',
  'bg-emerald-500',
  'bg-teal-500',
  'bg-cyan-500',
  'bg-sky-500',
  'bg-blue-500',
  'bg-indigo-500',
  'bg-violet-500',
  'bg-purple-500',
  'bg-fuchsia-500',
  'bg-pink-500',
  'bg-rose-500',
];

const getFallbackColor = (text: string) => {
  if (!text) return FALLBACK_COLORS[0];
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }
  const index = Math.abs(hash) % FALLBACK_COLORS.length;
  return FALLBACK_COLORS[index];
};

export const ServiceLogo: React.FC<ServiceLogoProps> = ({ src, alt, className, fallbackText }) => {
  const [error, setError] = useState(false);
  
  // Reset error state when src changes
  useEffect(() => {
    setError(false);
  }, [src]);

  // Use the provided src if available and no error occurred
  const showImage = !error && src;

  if (showImage) {
    return (
      <img
        src={src}
        alt={alt}
        className={cn("object-cover", className)}
        onError={() => setError(true)}
        crossOrigin="anonymous" 
      />
    );
  }

  // Fallback rendering
  const text = fallbackText || alt || '?';
  const firstChar = text.charAt(0).toUpperCase();
  const bgColor = getFallbackColor(text);

  return (
    <div 
      className={cn(
        "flex items-center justify-center text-white font-bold select-none",
        bgColor,
        className
      )}
      title={text}
    >
      {firstChar}
    </div>
  );
};
