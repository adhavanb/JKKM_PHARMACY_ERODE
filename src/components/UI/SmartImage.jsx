import React, { useState, useEffect } from 'react';

/**
 * SmartImage
 * Robust image component with smooth fade-in, skeleton shimmer, and resilient fallback handling.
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
  fallbackSrc = '/assets/images/aboutimg.jpg',
  onClick,
}) {
  const cleanInitialSrc = (src && typeof src === 'string' && src.trim() !== '') ? src.trim() : fallbackSrc;
  const [currentSrc, setCurrentSrc] = useState(cleanInitialSrc);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    const valid = (src && typeof src === 'string' && src.trim() !== '') ? src.trim() : fallbackSrc;
    setCurrentSrc(valid);
    setIsLoaded(false);
    setHasError(false);
  }, [src, fallbackSrc]);

  const handleLoad = () => {
    setIsLoaded(true);
  };

  const handleError = () => {
    if (!hasError && currentSrc !== fallbackSrc) {
      setHasError(true);
      setCurrentSrc(fallbackSrc);
    } else {
      setIsLoaded(true); // show fallback image
    }
  };

  const ratioStyle = aspectRatio ? { aspectRatio } : {};

  return (
    <div
      className={`relative overflow-hidden w-full bg-slate-100 rounded-2xl ${containerClassName}`}
      style={ratioStyle}
      onClick={onClick}
    >
      {/* Shimmer skeleton shown while loading */}
      {!isLoaded && (
        <div className="absolute inset-0 skeleton-shimmer w-full h-full" style={{ borderRadius: 'inherit' }} />
      )}

      <img
        src={currentSrc || fallbackSrc}
        alt={alt}
        loading={loading}
        decoding={decoding}
        fetchPriority={fetchPriority}
        onLoad={handleLoad}
        onError={handleError}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          isLoaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
}
