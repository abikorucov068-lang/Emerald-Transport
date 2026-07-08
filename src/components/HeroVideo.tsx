import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import heroPoster from '../assets/transport/hero-poster.jpg';
import heroMobilePoster from '../assets/transport/hero-mobile-poster.jpg';

// Served from public/videos — Vite serves files under public/ as-is at the root path.
const VIDEO_SRC = '/videos/hero-background.mp4';        // десктоп (горизонтальный 16:9)
const MOBILE_VIDEO_SRC = '/videos/hero-mobile.mp4';    // мобильный (вертикальный 9:16)
const MOBILE_QUERY = '(max-width: 767px)';

interface HeroVideoProps {
  translate: (key: string) => string;
}

export default function HeroVideo({ translate }: HeroVideoProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [isNearViewport, setIsNearViewport] = useState(false);
  const [hasPlayedOnce, setHasPlayedOnce] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(MOBILE_QUERY).matches
  );
  const prefersReducedMotion = useReducedMotion();
  const showText = prefersReducedMotion || hasPlayedOnce || videoFailed;
  const posterSrc = isMobile ? heroMobilePoster : heroPoster;

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const videoY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const videoScale = useTransform(scrollYProgress, [0, 1], [1, 1.18]);

  // Defer fetching the full video until the section is about to enter the
  // viewport, and skip it entirely on a flagged slow/data-saver connection.
  useEffect(() => {
    const connection = (navigator as any).connection;
    if (connection && (connection.saveData || /2g/.test(connection.effectiveType ?? ''))) {
      setVideoFailed(true);
      return;
    }

    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') {
      setIsNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsNearViewport(true);
          observer.disconnect();
        }
      },
      { rootMargin: '200px' }
    );
    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  // Подстраховка: текст появляется максимум через 5 c, даже если ролик длинный
  // или зациклен (для мобильного вертикального клипа, который может быть длиннее).
  useEffect(() => {
    const t = setTimeout(() => setHasPlayedOnce(true), 5000);
    return () => clearTimeout(t);
  }, []);

  // Следим за шириной экрана, чтобы выбрать мобильный постер
  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY);
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    if (!isNearViewport) return;
    const video = videoRef.current;
    if (!video) return;

    video.load();
    const playAttempt = video.play();
    if (playAttempt !== undefined) {
      playAttempt.catch(() => setVideoFailed(true));
    }
    // Перезагружаем при смене брейкпоинта, чтобы подхватить нужный источник.
  }, [isNearViewport, isMobile]);

  // No `loop` attribute: the clip plays once, the text flies in right as it
  // finishes, then it keeps looping quietly in the background from here on.
  const handleEnded = () => {
    setHasPlayedOnce(true);
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
    video.play().catch(() => {});
  };

  return (
    <section
      ref={sectionRef}
      id="hero-video"
      className="relative h-screen w-full overflow-hidden bg-dark-green"
    >
      {!videoFailed ? (
        <motion.video
          ref={videoRef}
          className="absolute inset-0 z-0 h-full w-full object-cover object-center"
          style={prefersReducedMotion ? undefined : { y: videoY, scale: videoScale }}
          poster={posterSrc}
          autoPlay
          muted
          playsInline
          preload="metadata"
          onEnded={handleEnded}
          onError={() => setVideoFailed(true)}
        >
          {/* Источник выбираем в JS (isMobile), а не через media на <source>:
              браузеры внутри <video> media-атрибут часто игнорируют. */}
          {isNearViewport && (
            <source key={isMobile ? 'm' : 'd'} src={isMobile ? MOBILE_VIDEO_SRC : VIDEO_SRC} />
          )}
        </motion.video>
      ) : (
        <img
          src={posterSrc}
          alt=""
          className="absolute inset-0 z-0 h-full w-full object-cover object-center"
        />
      )}

      {/* Bottom-anchored scrim: stays out of the video up top, guarantees contrast where the text sits */}
      <div
        className="absolute inset-0 z-10"
        style={{
          background:
            'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.08) 38%, rgba(0,0,0,0.62) 70%, rgba(0,0,0,0.94) 100%)',
        }}
      />

      <div className="relative z-20 flex h-full w-full flex-col items-center justify-end px-4 sm:px-6 pb-[22vh] sm:pb-12 md:pb-14 text-center">
        <div className="max-w-3xl">
          <motion.h1
            initial={prefersReducedMotion ? false : { opacity: 0, y: 44 }}
            animate={showText ? { opacity: 1, y: 0 } : { opacity: 0, y: 44 }}
            transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1] }}
            className="font-sans font-extrabold text-[58px] sm:text-[68px] md:text-[88px] leading-[1.12] pb-[0.14em] tracking-tight text-balance text-emerald-shimmer [filter:drop-shadow(0_3px_22px_rgba(0,0,0,0.5))]"
          >
            Emerald Logistics
          </motion.h1>
          <motion.p
            initial={prefersReducedMotion ? false : { opacity: 0, y: 44 }}
            animate={showText ? { opacity: 1, y: 0 } : { opacity: 0, y: 44 }}
            transition={{ duration: 1.4, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 sm:mt-5 text-2xl sm:text-2xl md:text-3xl font-bold tracking-wide text-emerald-shimmer [--shimmer-speed:2.5s] [filter:drop-shadow(0_2px_14px_rgba(0,0,0,0.45))]"
          >
            {translate("hero-video-subtitle")}
          </motion.p>
        </div>
      </div>
    </section>
  );
}
