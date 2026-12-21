import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export default function SectionHeading({ eyebrow, title, viewAllHref, className = '' }) {
  return (
    <div className={`relative mb-4 flex items-center justify-center ${className}`}>
      <div className="text-center">
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <p className="mt-1 font-display font-bold uppercase text-union-600 sm:text-[20px]">
          {title}
        </p>
      </div>

      {viewAllHref && (
        <Link
          to={viewAllHref}
          className="absolute right-0 hidden shrink-0 items-center gap-1 text-sm font-semibold text-union-600 hover:underline sm:flex"
        >
          Xem tất cả <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
