'use client';

import { useEffect, useRef, type ImgHTMLAttributes } from 'react';
import { getImageUrl, isVideoUrl } from '../../../utils/imageUrl';

interface MediaProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  /** An image or video path, as picked in Tina. */
  src: string;
  alt: string;
  /** Shows video controls (with sound) instead of a silent loop. */
  controls?: boolean;
}

/** Renders an uploaded image or video. Videos loop silently while on screen. */
export const Media = ({ src, alt, controls, className, ...imageProps }: MediaProps) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const url = getImageUrl(src);
  const isVideo = isVideoUrl(url);

  useEffect(() => {
    const video = videoRef.current;
    // With reduced motion the video stays on its first frame.
    if (!video || controls || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const observer = new IntersectionObserver((entries) => {
      if (entries[entries.length - 1].isIntersecting) video.play().catch(() => {});
      else video.pause();
    });
    observer.observe(video);
    return () => observer.disconnect();
  }, [url, controls]);

  if (!url) return null;

  if (!isVideo) {
    return <img src={url} alt={alt} className={className} {...imageProps} />;
  }

  return (
    <video
      ref={videoRef}
      // The fragment makes browsers show the first frame before playback starts.
      src={`${url}#t=0.001`}
      aria-label={alt || undefined}
      className={className}
      controls={controls}
      muted={!controls}
      loop
      playsInline
      preload="metadata"
    />
  );
};
