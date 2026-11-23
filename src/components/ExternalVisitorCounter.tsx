import React from 'react';

interface ExternalVisitorCounterProps {
  refreshKey?: number;
  className?: string;
}

/**
 * Renders the user-configured HitWebCounter (#21529388) live visitor counter widget.
 */
export const ExternalVisitorCounter: React.FC<ExternalVisitorCounterProps> = ({
  refreshKey = 0,
  className = ''
}) => {
  return (
    <div
      className={`inline-flex flex-col items-center justify-center bg-black px-4 py-2.5 rounded-xl border-2 border-amber-500/70 shadow-[0_0_20px_rgba(245,158,11,0.25)] text-center ${className}`}
    >
      <a
        href="https://www.hitwebcounter.com/age-calculator"
        target="_blank"
        rel="noopener noreferrer"
        title="Find Your Age in Weeks"
        className="inline-block"
      >
        <img
          key={refreshKey}
          src="https://www.hitwebcounter.com/counter/counter.php?page=21529388&style=0005&nbdigits=9&type=page"
          alt="Find Your Age in Weeks"
          decoding="async"
          referrerPolicy="no-referrer-when-downgrade"
          className="border-0 max-w-full h-auto block"
        />
      </a>
      <a
        href="https://www.hitwebcounter.com/"
        target="_blank"
        rel="noopener noreferrer"
        className="mt-1.5 font-sans text-[9px] text-[#6D6C72] hover:text-amber-300 no-underline font-bold tracking-wide transition-colors"
      >
        Total Count
      </a>
    </div>
  );
};
