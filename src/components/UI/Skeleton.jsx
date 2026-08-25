/**
 * Skeleton.jsx
 *
 * Shimmer loading skeleton system. Renders visually-appropriate placeholder
 * blocks that match the final content layout to prevent layout shift (CLS)
 * and eliminate the perception of slow loads.
 *
 * Usage:
 *   <Skeleton type="text" lines={3} />
 *   <Skeleton type="card" count={4} />
 *   <Skeleton type="hero" />
 *   <Skeleton type="avatar" />
 *   <Skeleton type="image" aspectRatio="16/9" />
 *   <Skeleton type="faculty-card" count={8} />
 *   <Skeleton type="gallery-grid" count={8} />
 *   <Skeleton type="news-row" count={4} />
 *   <Skeleton type="stat-bar" count={4} />
 *   <Skeleton type="table-row" count={6} />
 *   <Skeleton type="infrastructure" />
 *   <Skeleton type="circular-item" count={3} />
 */

import React from 'react';

// ── Shimmer base style (injected once via className) ──────────────────────────
// The animation is driven by a CSS keyframe injected into index.css

function Shimmer({ className = '', style = {} }) {
  return (
    <div
      className={`skeleton-shimmer rounded-xl ${className}`}
      style={style}
    />
  );
}

// ── Primitive blocks ──────────────────────────────────────────────────────────

function TextLines({ lines = 2 }) {
  return (
    <div className="flex flex-col gap-2.5 w-full">
      {Array.from({ length: lines }).map((_, i) => (
        <Shimmer
          key={i}
          className="h-4 rounded-lg"
          style={{ width: i === lines - 1 ? '65%' : '100%' }}
        />
      ))}
    </div>
  );
}

// ── Skeleton types ────────────────────────────────────────────────────────────

function HeroSkeleton() {
  return (
    <div className="relative h-[80vh] sm:h-[88vh] w-full overflow-hidden">
      <Shimmer className="absolute inset-0 w-full h-full rounded-none" style={{ borderRadius: 0 }} />
      {/* Simulated dot indicators at bottom */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2.5 z-10">
        {[1, 2, 3, 4, 5].map(i => (
          <Shimmer key={i} className="w-3 h-3 rounded-full" style={{ opacity: i === 1 ? 1 : 0.4 }} />
        ))}
      </div>
    </div>
  );
}

function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-8 rounded-[2rem] border border-slate-100 flex flex-col gap-5 bg-white shadow-sm">
          <Shimmer className="w-14 h-14 rounded-2xl" />
          <Shimmer className="h-5 w-3/4 rounded-lg" />
          <TextLines lines={3} />
        </div>
      ))}
    </div>
  );
}

function FacultyCardSkeleton({ count = 8 }) {
  return (
    <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-6 bg-white border border-slate-100 rounded-3xl shadow-sm flex flex-col items-center gap-4">
          <Shimmer className="w-32 h-32 rounded-full" />
          <Shimmer className="h-5 w-2/3 rounded-lg" />
          <Shimmer className="h-4 w-1/2 rounded-lg" />
          <Shimmer className="h-6 w-1/3 rounded-full" />
        </div>
      ))}
    </div>
  );
}

function GalleryGridSkeleton({ count = 8 }) {
  const heights = [240, 320, 200, 280, 360, 220, 300, 260];
  return (
    <div className="max-w-7xl mx-auto columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-6 space-y-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="break-inside-avoid mb-6">
          <Shimmer
            className="w-full rounded-3xl"
            style={{ height: heights[i % heights.length] }}
          />
        </div>
      ))}
    </div>
  );
}

function NewsRowSkeleton({ count = 4 }) {
  return (
    <div className="flex flex-col gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="p-6 sm:p-8 bg-white border border-slate-100 rounded-3xl shadow-sm flex flex-col sm:flex-row gap-6">
          <Shimmer className="w-full sm:w-44 h-36 rounded-2xl shrink-0" />
          <div className="flex flex-col gap-3 flex-1 pt-2">
            <div className="flex gap-2">
              <Shimmer className="h-5 w-16 rounded-full" />
              <Shimmer className="h-5 w-24 rounded-full" />
            </div>
            <Shimmer className="h-6 w-3/4 rounded-lg" />
            <TextLines lines={2} />
          </div>
        </div>
      ))}
    </div>
  );
}

function StatBarSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="text-center flex flex-col items-center gap-2">
          <Shimmer className="h-10 w-20 rounded-lg mx-auto" />
          <Shimmer className="h-4 w-28 rounded-lg mx-auto" />
        </div>
      ))}
    </div>
  );
}

function TableRowSkeleton({ count = 6, cols = 4 }) {
  return (
    <div className="flex flex-col gap-3">
      {/* Header row */}
      <div className="flex gap-4 px-4 py-3 bg-slate-50 rounded-xl">
        {Array.from({ length: cols }).map((_, j) => (
          <Shimmer key={j} className="h-4 rounded" style={{ flex: 1 }} />
        ))}
      </div>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-4 px-4 py-3 border-b border-slate-50">
          {Array.from({ length: cols }).map((_, j) => (
            <Shimmer key={j} className="h-4 rounded" style={{ flex: 1 }} />
          ))}
        </div>
      ))}
    </div>
  );
}

function InfrastructureSkeleton() {
  return (
    <div className="max-w-6xl mx-auto">
      {/* Tab bar */}
      <div className="flex gap-3 mb-12 bg-white p-3 border border-slate-100 rounded-[2rem] shadow-sm">
        {Array.from({ length: 5 }).map((_, i) => (
          <Shimmer key={i} className="flex-1 h-12 rounded-2xl" />
        ))}
      </div>
      {/* Content panel */}
      <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-2 gap-12">
        <Shimmer className="w-full h-80 sm:h-96 rounded-[2rem]" />
        <div className="flex flex-col gap-6 pt-4">
          <Shimmer className="h-8 w-2/3 rounded-lg" />
          <TextLines lines={5} />
          <div className="flex flex-col gap-3 mt-4">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="flex gap-3">
                <Shimmer className="w-4 h-4 rounded-full mt-1 shrink-0" />
                <Shimmer className="h-4 rounded flex-1" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CircularItemSkeleton({ count = 3 }) {
  return (
    <div className="flex flex-col gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex gap-4">
          <Shimmer className="w-16 h-16 rounded-2xl shrink-0" />
          <div className="flex flex-col gap-2 justify-center flex-1">
            <Shimmer className="h-4 w-3/4 rounded-lg" />
            <TextLines lines={2} />
          </div>
        </div>
      ))}
    </div>
  );
}

function BellSignalsSkeleton() {
  return (
    <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl">
      <Shimmer className="h-8 w-2/3 rounded-lg mb-6" />
      <div className="flex flex-col gap-6">
        <div className="rounded-2xl border border-slate-100 p-4">
          <Shimmer className="h-6 w-1/2 rounded-lg mb-3" />
          <TextLines lines={4} />
        </div>
        {[1, 2, 3].map(i => (
          <div key={i}>
            <Shimmer className="h-5 w-1/3 rounded-lg mb-2" />
            <TextLines lines={3} />
          </div>
        ))}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-2">
          {[1, 2].map(i => (
            <Shimmer key={i} className="w-full h-52 rounded-2xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

function AboutContentSkeleton() {
  return (
    <div className="flex flex-col gap-6">
      <TextLines lines={5} />
      <div className="bg-slate-50 border border-slate-100 rounded-2xl p-6">
        <Shimmer className="h-5 w-1/3 rounded-lg mb-3" />
        <TextLines lines={3} />
      </div>
    </div>
  );
}

function FileListSkeleton({ count = 5 }) {
  return (
    <div className="flex flex-col gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex items-center gap-4 p-4 bg-slate-50 border border-slate-100 rounded-2xl">
          <Shimmer className="w-10 h-10 rounded-xl shrink-0" />
          <div className="flex flex-col gap-2 flex-1">
            <Shimmer className="h-4 w-3/4 rounded" />
            <Shimmer className="h-3 w-1/2 rounded" />
          </div>
          <Shimmer className="w-24 h-8 rounded-xl shrink-0" />
        </div>
      ))}
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────

export default function Skeleton({ type = 'text', count, lines, aspectRatio, cols }) {
  switch (type) {
    case 'hero':           return <HeroSkeleton />;
    case 'card':           return <CardSkeleton count={count} />;
    case 'faculty-card':   return <FacultyCardSkeleton count={count} />;
    case 'gallery-grid':   return <GalleryGridSkeleton count={count} />;
    case 'news-row':       return <NewsRowSkeleton count={count} />;
    case 'stat-bar':       return <StatBarSkeleton count={count} />;
    case 'table-row':      return <TableRowSkeleton count={count} cols={cols} />;
    case 'infrastructure': return <InfrastructureSkeleton />;
    case 'circular-item':  return <CircularItemSkeleton count={count} />;
    case 'bell-signals':   return <BellSignalsSkeleton />;
    case 'about-content':  return <AboutContentSkeleton />;
    case 'file-list':      return <FileListSkeleton count={count} />;
    case 'image':
      return (
        <Shimmer
          className="w-full rounded-2xl"
          style={{ aspectRatio: aspectRatio || '16/9' }}
        />
      );
    case 'avatar':
      return <Shimmer className="w-32 h-32 rounded-full" />;
    case 'text':
    default:
      return <TextLines lines={lines} />;
  }
}
