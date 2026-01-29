
import React from 'react';

export const COLORS = {
  blue: '#155685',
  teal: '#34A0A4',
  yellow: '#FFC605',
};

export const Logo = ({ className }: { className?: string }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    <div className="bg-eduYellow p-2 rounded-lg">
      <i className="fas fa-graduation-cap text-eduBlue text-2xl"></i>
    </div>
    <span className="text-2xl font-bold tracking-tight text-eduBlue">
      IU<span className="text-eduTeal">Connect</span>
    </span>
  </div>
);
