import { motion } from 'framer-motion';
import { ease, duration, stagger } from '../../design/motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Word-by-word masked rise, for display-scale type.
 *
 * Each word sits in an overflow-hidden wrapper and slides up from below its own
 * baseline, so the line assembles rather than fading in as a block. This is the
 * one place the site spends real motion budget.
 *
 * Under reduced motion it renders plain text with no wrappers at all — not a
 * zero-duration animation, so there is nothing for a screen reader or a
 * text-selection to trip over.
 */
export function RevealText({
  text,
  className = '',
  as: Tag = 'span',
  delay = 0,
}: {
  text: string;
  className?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  delay?: number;
}) {
  const reduce = useReducedMotion();

  if (reduce) return <Tag className={className}>{text}</Tag>;

  const words = text.split(' ');

  return (
    <Tag className={className}>
      {/* The full string stays available to assistive tech as one label. */}
      <span className="sr-only">{text}</span>
      <motion.span
        aria-hidden="true"
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: stagger.sibling, delayChildren: delay } },
        }}
      >
        {words.map((word, i) => (
          <span
            key={`${word}-${i}`}
            // Inline-block + clipped so the rise is masked by the line box.
            className="inline-block overflow-hidden align-bottom"
            style={{ paddingBottom: '0.08em' }}
          >
            <motion.span
              className="inline-block"
              variants={{
                hidden: { y: '110%' },
                visible: {
                  y: '0%',
                  transition: { duration: duration.signature, ease: ease.expoOut },
                },
              }}
            >
              {word}
              {i < words.length - 1 ? ' ' : ''}
            </motion.span>
          </span>
        ))}
      </motion.span>
    </Tag>
  );
}
