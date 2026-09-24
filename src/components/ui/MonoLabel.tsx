import type { ReactNode } from 'react';

/** Uppercase mono eyebrow. The one repeated typographic device in the system. */
export function MonoLabel({
  children,
  className = '',
  as: Tag = 'span',
}: {
  children: ReactNode;
  className?: string;
  as?: 'span' | 'p' | 'h2' | 'div';
}) {
  return (
    <Tag className={`font-mono text-label uppercase text-ash ${className}`}>{children}</Tag>
  );
}

/** Section number + name, used where a section needs an explicit header. */
export function SectionHead({
  index,
  title,
  className = '',
  headingTabIndex,
}: {
  index: string;
  title: string;
  className?: string;
  headingTabIndex?: -1;
}) {
  return (
    <div className={`flex items-baseline gap-4 ${className}`}>
      <span className="font-mono text-label uppercase text-amber">{index}</span>
      <h2
        tabIndex={headingTabIndex}
        className="font-mono text-label uppercase tracking-[0.12em] text-ash"
      >
        {title}
      </h2>
    </div>
  );
}
