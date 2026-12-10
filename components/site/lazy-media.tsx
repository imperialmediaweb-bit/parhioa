'use client';

import dynamic from 'next/dynamic';

/** Galeriile se încarcă doar în browser, după restul paginii. */
export const PhotoGallery = dynamic(() => import('./photo-gallery').then((m) => m.PhotoGallery), {
  ssr: false,
  loading: () => <div className="min-h-[420px]" />,
});

export const VideoGallery = dynamic(() => import('./featured-video').then((m) => m.VideoGallery), {
  ssr: false,
  loading: () => <div className="mx-auto aspect-[16/9] max-w-5xl rounded-[24px] bg-burgundy-dark/10" />,
});
