import React from 'react';
import Skeleton from './Skeleton';

function Shimmer({ className = '', style = {} }) {
  return (
    <div
      className={`skeleton-shimmer rounded-xl ${className}`}
      style={style}
    />
  );
}

export function StudyInIndiaSkeleton() {
  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      <div className="max-w-7xl mx-auto mb-12 text-center flex flex-col items-center">
        {/* Slider Skeleton */}
        <Shimmer className="w-full h-[360px] sm:h-[460px] rounded-[2.5rem] mb-16" />
        <Shimmer className="h-6 w-44 rounded-full mb-4" />
        <Shimmer className="h-10 w-96 rounded-lg mb-6" />
        <Shimmer className="h-4 w-[600px] rounded-lg mb-2" />
        <Shimmer className="h-4 w-[480px] rounded-lg" />
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        {/* Intro */}
        <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl flex flex-col gap-4">
          <Shimmer className="h-8 w-80 rounded-lg" />
          <Skeleton type="text" lines={4} />
        </div>
        {/* Grid cards */}
        <Skeleton type="card" count={4} />
      </div>
    </div>
  );
}

export function LibrarySkeleton() {
  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      <div className="max-w-7xl mx-auto mb-16 text-center flex flex-col items-center">
        <Shimmer className="h-6 w-44 rounded-full mb-4" />
        <Shimmer className="h-10 w-96 rounded-lg mb-4" />
        <Shimmer className="h-4 w-[500px] rounded-lg" />
      </div>

      <div className="max-w-7xl mx-auto flex flex-col gap-12">
        <Skeleton type="stat-bar" count={4} />
        <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl flex flex-col gap-6">
          <Shimmer className="h-8 w-64 rounded-lg" />
          <Skeleton type="table-row" count={5} cols={5} />
        </div>
      </div>
    </div>
  );
}

export function AdmissionSkeleton() {
  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      <div className="max-w-7xl mx-auto mb-16 text-center flex flex-col items-center">
        <Shimmer className="h-6 w-48 rounded-full mb-4" />
        <Shimmer className="h-10 w-96 rounded-lg" />
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-12">
        {/* Form Skeleton */}
        <div className="lg:col-span-2 bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl flex flex-col gap-6">
          <Shimmer className="h-8 w-60 rounded-lg" />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="flex flex-col gap-2">
                <Shimmer className="h-4 w-24 rounded" />
                <Shimmer className="h-12 rounded-xl" />
              </div>
            ))}
          </div>
          <Shimmer className="h-14 rounded-2xl w-full mt-4" />
        </div>

        {/* Sidebar Info */}
        <div className="flex flex-col gap-8">
          <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl flex flex-col gap-4">
            <Shimmer className="h-6 w-40 rounded-lg" />
            <Skeleton type="text" lines={3} />
            <Shimmer className="h-12 rounded-2xl w-full" />
          </div>
          <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl flex flex-col gap-4">
            <Shimmer className="h-6 w-48 rounded-lg" />
            <Skeleton type="file-list" count={3} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function ContactSkeleton() {
  return (
    <div className="min-h-screen bg-transparent py-12 px-6">
      <div className="max-w-7xl mx-auto mb-16 text-center flex flex-col items-center">
        <Shimmer className="h-6 w-32 rounded-full mb-4" />
        <Shimmer className="h-10 w-80 rounded-lg" />
      </div>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Contact Info Cards */}
        <div className="flex flex-col gap-8">
          <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 shadow-xl flex flex-col gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex gap-4 items-start">
                <Shimmer className="w-12 h-12 rounded-2xl shrink-0" />
                <div className="flex flex-col gap-2 flex-1 pt-1">
                  <Shimmer className="h-5 w-32 rounded" />
                  <Shimmer className="h-4 w-3/4 rounded" />
                </div>
              </div>
            ))}
          </div>
          {/* Map Shimmer */}
          <Shimmer className="w-full h-80 rounded-[2.5rem] shadow-xl" />
        </div>

        {/* Contact Form */}
        <div className="bg-white border border-slate-100 rounded-[2.5rem] p-8 sm:p-12 shadow-xl flex flex-col gap-6">
          <Shimmer className="h-8 w-48 rounded-lg" />
          {[1, 2, 3].map(i => (
            <div key={i} className="flex flex-col gap-2">
              <Shimmer className="h-4 w-20 rounded" />
              <Shimmer className="h-12 rounded-xl" style={{ height: i === 3 ? 120 : 48 }} />
            </div>
          ))}
          <Shimmer className="h-12 rounded-xl w-full mt-4" />
        </div>
      </div>
    </div>
  );
}

export function DynamicPageSkeleton() {
  return (
    <div className="min-h-screen bg-slate-50 py-12 px-6 -mt-24 pt-24 flex flex-col gap-12">
      {/* Hero Header */}
      <div className="relative py-24 md:py-32 bg-white/40 border-b border-white mb-12 flex flex-col items-center gap-4">
        <Shimmer className="h-12 w-[60%] rounded-xl" />
        <Shimmer className="h-6 w-[40%] rounded-lg" />
      </div>

      {/* Content Blocks */}
      <div className="max-w-4xl mx-auto w-full bg-white/75 p-8 rounded-3xl border border-white flex flex-col gap-6">
        <Shimmer className="h-8 w-80 rounded-lg mb-2" />
        <Skeleton type="text" lines={5} />
      </div>

      <div className="max-w-5xl mx-auto w-full grid grid-cols-1 md:grid-cols-2 gap-12">
        <Shimmer className="w-full h-80 rounded-3xl" />
        <div className="flex flex-col gap-4 justify-center">
          <Shimmer className="h-8 w-60 rounded-lg" />
          <Skeleton type="text" lines={4} />
        </div>
      </div>
    </div>
  );
}
