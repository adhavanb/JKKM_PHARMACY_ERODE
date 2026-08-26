import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

export default function RouteTransition({ children }) {
  const location = useLocation();
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Trigger top progress bar on route change
    setLoading(true);
    setProgress(30);

    const timer1 = setTimeout(() => setProgress(75), 60);
    const timer2 = setTimeout(() => {
      setProgress(100);
      setTimeout(() => setLoading(false), 120);
    }, 150);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
    };
  }, [location.pathname]);

  return (
    <div className="relative w-full">
      {/* Route Change Top Progress Bar */}
      {loading && (
        <div
          className="fixed top-0 left-0 h-1 bg-gradient-to-r from-primary via-purple-500 to-indigo-600 z-[99999] transition-all duration-200 ease-out"
          style={{ width: `${progress}%` }}
        />
      )}

      {/* Robust Page Container */}
      <div key={location.pathname} className="w-full">
        {children}
      </div>
    </div>
  );
}
