import React from 'react';

export default function FloatingShapes() {
  return (
    <>
      <div className="shape shape-1">
        <svg width="100" height="100" viewBox="0 0 100 100" fill="none">
          <path d="M10 20 L50 10 L90 30 L15 80 Z" stroke="#6b7280" strokeWidth="1.5"/>
          <circle cx="10" cy="20" r="4" fill="#6b7280"/>
          <circle cx="50" cy="10" r="4" fill="#6b7280"/>
          <circle cx="90" cy="30" r="4" fill="#6b7280"/>
          <circle cx="15" cy="80" r="4" fill="#6b7280"/>
          <line x1="10" y1="20" x2="90" y2="30" stroke="#6b7280" strokeWidth="1"/>
          <line x1="50" y1="10" x2="15" y2="80" stroke="#6b7280" strokeWidth="1"/>
        </svg>
      </div>
      <div className="shape shape-2">
        <svg width="60" height="60" viewBox="0 0 100 100" fill="none">
          <path d="M20 80 L50 20 L80 70 Z" stroke="#4b5563" strokeWidth="1.5"/>
          <circle cx="20" cy="80" r="3" fill="#4b5563"/>
          <circle cx="50" cy="20" r="3" fill="#4b5563"/>
          <circle cx="80" cy="70" r="3" fill="#4b5563"/>
          <line x1="50" y1="20" x2="50" y2="60" stroke="#4b5563" strokeWidth="1"/>
          <circle cx="50" cy="60" r="2" fill="#4b5563"/>
          <line x1="20" y1="80" x2="50" y2="60" stroke="#4b5563" strokeWidth="1"/>
          <line x1="80" y1="70" x2="50" y2="60" stroke="#4b5563" strokeWidth="1"/>
        </svg>
      </div>
      <div className="shape shape-3">
        <svg width="120" height="120" viewBox="0 0 100 100" fill="none">
          <path d="M10 40 L60 10 L90 50 L40 90 Z" stroke="#dcfce7" strokeWidth="1.5"/>
          <circle cx="10" cy="40" r="3" fill="#dcfce7"/>
          <circle cx="60" cy="10" r="3" fill="#dcfce7"/>
          <circle cx="90" cy="50" r="3" fill="#dcfce7"/>
          <circle cx="40" cy="90" r="3" fill="#dcfce7"/>
          <line x1="10" y1="40" x2="90" y2="50" stroke="#dcfce7" strokeWidth="1"/>
          <line x1="60" y1="10" x2="40" y2="90" stroke="#dcfce7" strokeWidth="1"/>
        </svg>
      </div>
    </>
  );
}