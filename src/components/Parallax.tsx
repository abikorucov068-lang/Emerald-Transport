import { ReactNode, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';

interface ParallaxProps {
  children?: ReactNode;
  className?: string;
  speed?: number;
}

export default function Parallax({ children, className, speed = 50 }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-speed, speed]);

  return (
    <motion.div ref={ref} className={className} style={prefersReducedMotion ? undefined : { y }}>
      {children}
    </motion.div>
  );
}
