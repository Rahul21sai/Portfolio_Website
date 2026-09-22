import { useState } from 'react';

export interface AchievementMediaProps {
  src: string;
  alt: string;
  result: string;
  event: string;
}

export function AchievementMedia({ src, alt, result, event }: AchievementMediaProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        data-achievement-fallback
        className="flex aspect-[720/490] flex-col justify-between border border-line-strong bg-raise p-6"
      >
        <span className="font-mono text-label uppercase text-ash">HackerRank Orchestrate</span>
        <strong className="font-mono text-display-m text-amber">{result}</strong>
        <span className="font-mono text-label uppercase text-ash">{event}</span>
      </div>
    );
  }

  return (
    <img
      data-achievement-media
      src={src}
      alt={alt}
      width={720}
      height={490}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      className="aspect-[720/490] w-full border border-line object-cover"
    />
  );
}
