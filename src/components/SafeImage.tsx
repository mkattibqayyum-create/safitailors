import { useState } from 'react';
import { Scissors } from 'lucide-react';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FBEAEB] via-[#F5E4E5] to-[#E7D6D7] text-[#4E051A] p-4 text-center ${className}`}
      >
        {!className.includes('absolute') && (
          <>
            <Scissors className="w-6 h-6 opacity-50 mb-1.5" />
            <span className="font-headline text-[11px] tracking-wide opacity-75 line-clamp-2">
              {fallbackLabel || alt}
            </span>
          </>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
