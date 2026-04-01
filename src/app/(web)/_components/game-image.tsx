import { useEffect, useRef, useState } from 'react';

interface GameImageProps {
  src: string;
  alt: string;
}

function GameImage({ src, alt }: GameImageProps) {
  const [loaded, setLoaded] = useState(false);
  const imageRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    const img = imageRef.current;
    if (!img) return;

    if (img.complete && img.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  return (
    <div className='relative h-full w-full overflow-hidden'>
      {/* Image */}
      <img
        ref={imageRef}
        src={src}
        alt={alt}
        loading='lazy'
        onLoad={() => setLoaded(true)}
        onError={() => setLoaded(true)}
        className={`h-full w-full object-cover transition-all duration-500 group-hover:scale-105 ${loaded ? 'blur-0 opacity-100' : 'opacity-70 blur-lg'}`}
      />

      {/* Optional overlay shimmer */}
      {!loaded && (
        <div className='absolute inset-0 animate-pulse bg-linear-to-r from-gray-900/20 via-gray-700/30 to-gray-900/20'></div>
      )}
    </div>
  );
}

export default GameImage;
