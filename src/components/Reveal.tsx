import { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  amount?: number;
  hoverLift?: boolean;
  lifted?: boolean;              // «залипший» подъём (выбран как radio) — держится после клика
  onClick?: () => void;
}

export default function Reveal({
  children,
  className,
  delay = 0,
  y = 32,
  amount = 0.15,
  hoverLift = false,
  lifted = false,
  onClick,
}: RevealProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      onClick={onClick}
      initial={prefersReducedMotion ? false : { opacity: 0, y }}
      // Когда элемент выбран (lifted) — остаётся приподнятым (y:-8) и после того,
      // как отпустили; иначе стоит на месте (y:0).
      whileInView={{ opacity: 1, y: lifted && !prefersReducedMotion ? -8 : 0 }}
      whileHover={
        hoverLift && !prefersReducedMotion
          ? { y: -8, transition: { duration: 0.3, ease: 'easeOut' } }
          : undefined
      }
      // Небольшой отрицательный отступ снизу: анимация стартует, как только элемент
      // въезжает в кадр (важно для мобильных — высокий экран съедал движение, когда
      // порог был высоким). amount=0.15 надёжно срабатывает и на коротких вьюпортах.
      viewport={{ once: true, amount, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.9, delay, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}
