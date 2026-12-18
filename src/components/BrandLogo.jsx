import React from 'react';

const BrandLogo = ({ lightText = false, tagline = 'WORK • HIRE • GROW' }) => (
  <div className="brand-logo">
    <div className="brand-logo-icon-outer">
      <div className="brand-logo-icon-inner">
        <svg viewBox="0 0 40 40" className="brand-svg" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path
            d="M5 27C5 17.5 11.7 11 20 11C28.3 11 35 17.5 35 27"
            stroke="#38BDF8"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M10 27C10 20.5 14.5 16 20 16C25.5 16 30 20.5 30 27"
            stroke="#60A5FA"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path
            d="M20 29V19M20 19L16 23M20 19L24 23"
            stroke="#FFFFFF"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </div>
    <div className="brand-text-group">
      <div className="brand-title-row">
        <span className={`brand-title ${lightText ? 'text-white' : 'text-emerald-dark'}`}>
          Career<span className="text-amber">Setu</span>
        </span>
      </div>
      <span className={`brand-tagline ${lightText ? 'text-emerald-light' : 'text-emerald-mid'}`}>
        {tagline}
      </span>
    </div>
  </div>
);

export default BrandLogo;
