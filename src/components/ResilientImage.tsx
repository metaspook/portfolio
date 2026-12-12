import { useState } from 'react';
import { Cpu } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackTitle: string;
  className?: string;
}

export function ResilientImage({
  src,
  alt,
  fallbackTitle,
  className = 'w-full h-full object-cover',
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="w-full h-full min-h-[200px] bg-gradient-to-br from-[#11151E] via-[#161D2C] to-[#0D111A] flex flex-col items-center justify-center p-6 text-center border border-[#1F2737]">
        <Cpu className="w-8 h-8 text-[#60A5FA] mb-3" aria-hidden="true" />
        <span className="text-sm font-medium text-[#CBD5E1]">{fallbackTitle}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
