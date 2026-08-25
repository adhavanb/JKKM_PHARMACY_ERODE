import React, { useState, useEffect } from 'react';

/**
 * SmartImage
 * Reusable image component designed to:
 * - Prevent Content Layout Shift (CLS) by reserving an aspect-ratio container.
 * - Render a shimmer loading skeleton until the image is loaded in the browser.
 * - Smoothly fade-in the image.
 * - Gracefully fallback to a neutral placeholder or a custom fallback image on load error.
 * - Standardize performance attributes (lazy/eager, async, fetchpriority).
 */
export default function SmartImage({
  src,
  alt = '',
  className = '',
  containerClassName = '',
  aspectRatio = '16/9',
  loading = 'lazy',
  decoding = 'async',
  fetchPriority = 'auto',
  fallbackSrc = '/assets/images/aboutimg.jpg', // sensible fallback
  onClick,
}) {
  const [status, setStatus] = useState('loading'); // loading | loaded | error
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setStatus('loading');
    setCurrentSrc(src);
  }, [src]);

  const handleLoad = () => {
    setStatus('loaded');
  };

  const handleError = () => {
    if (status !== 'error') {
      setStatus('error');
      setCurrentSrc(fallbackSrc);
    }
  };

  // Convert "16/9" string to inline style if not a standard tailwind ratio
  const ratioStyle = aspectRatio ? { aspectRatio } : {};

  return (
    <div
      className={`relative overflow-hidden w-full bg-slate-50/50 rounded-2xl ${containerClassName}`}
      style={ratioStyle}
      onClick={onClick}
    >
      {/* Shimmer skeleton shown while loading */}
      {status === 'loading' && (
        <div className="absolute inset-0 skeleton-shimmer w-full h-full rounded-2xl" style={{ borderRadius: 'inherit' }} />
      )}

      {currentSrc && (
        <img
          src={currentSrc}
          alt={alt}
          loading={loading}
          decoding={decoding}
          fetchpriority={fetchPriority}
          onLoad={handleLoad}
          onError={handleError}
          className={`w-full h-full object-cover transition-opacity duration-500 ease-in-out ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          } ${className}`}
        />
      )}
    </div>
  );
}
