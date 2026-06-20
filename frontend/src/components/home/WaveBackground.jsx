import React from 'react';

export default function WaveBackground() {
  return (
    <div className="wave-bg">
      <svg viewBox="0 0 1440 320" preserveAspectRatio="none">
        

        <path fill="#AFB3FF" opacity="0.55" d="M1200,320 L900,320 C600,320 150,40 100,130 C60,180 30,220 20,280 Z"></path>
        <path fill="#ffffff" opacity="0.65" d="M1200,320 L900,320 C600,320 150,40 100,130 C60,180 30,220 20,280 Z"></path>

        <path fill="#AFB3FF" opacity="1" d="M0,200 C200,300 350,300 550,220 C750,140 900,140 1100,220 C1250,280 1350,300 1440,120 L1440,320 L0,320 Z"></path>
        <path fill="#ffffff" opacity="0.65" d="M0,200 C200,300 350,300 550,220 C750,140 900,140 1100,220 C1250,280 1350,300 1440,120 L1440,320 L0,320 Z"></path>

      </svg>
    </div>
  );
}