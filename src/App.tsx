import { useState, useEffect, useRef, FormEvent } from 'react';
import { useInView, motion, AnimatePresence } from 'motion/react';
import {
  Truck,
  Plane,
  Ship,
  Train,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  Box,
  CheckCircle,
  Send,
  MapPin,
  Mail,
  Phone,
  MessageCircle,
  AlertCircle,
  Menu,
  X
} from 'lucide-react';
import { dictionary, transportSlides } from './data.ts';
import { Language } from './types.ts';
import HeroVideo from './components/HeroVideo.tsx';
import Reveal from './components/Reveal.tsx';
import Parallax from './components/Parallax.tsx';
import { countries, phoneMask } from './countries.ts';
import CountrySelect from './components/CountrySelect.tsx';
import logoMark from './assets/logo-mark.png';

// Fly-in from the left for staggered contact details
const flyLeft = {
  hidden: { opacity: 0, x: -40 },
  show: { opacity: 1, x: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
} as const;

// Одноразовые/временные почтовые домены — их часто используют, чтобы не светить себя.
const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com', '10minutemail.com', '10minutemail.net', '20minutemail.com',
  'guerrillamail.com', 'guerrillamail.info', 'guerrillamail.net', 'guerrillamail.org',
  'sharklasers.com', 'grr.la', 'temp-mail.org', 'tempmail.com', 'tempmailo.com',
  'tempmail.net', 'tempr.email', 'tempinbox.com', 'throwawaymail.com', 'trashmail.com',
  'trashmail.de', 'yopmail.com', 'yopmail.net', 'getnada.com', 'nada.email',
  'maildrop.cc', 'dispostable.com', 'fakeinbox.com', 'mintemail.com', 'mohmal.com',
  'emailondeck.com', 'moakt.com', 'mailnesia.com', 'mailcatch.com', 'spamgourmet.com',
  'mytemp.email', 'luxusmail.org', 'discard.email', 'discardmail.com', 'inboxbear.com',
  'burnermail.io', 'mailsac.com', 'tmail.ws', 'wegwerfmail.de', 'einrot.com',
]);

const isDisposableEmail = (email: string): boolean => {
  const domain = email.trim().toLowerCase().split('@')[1];
  return !!domain && DISPOSABLE_EMAIL_DOMAINS.has(domain);
};

export default function App() {
  const [lang, setLang] = useState<Language>('ru');

  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Шапка появляется с задержкой (либо сразу при первом скролле)
  const [headerVisible, setHeaderVisible] = useState(false);

  // Мобильное бургер-меню
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Carousel State
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isMobileView, setIsMobileView] = useState(() => window.innerWidth < 768);

  // Выбранная карточка (radio-поведение: клик поднимает и оставляет активной)
  const [activeService, setActiveService] = useState<number | null>(null);
  const [activeContact, setActiveContact] = useState<number | null>(null);

  // Stats Count values (анимированный отсчёт при попадании блока в зону видимости)
  const [statTrips, setStatTrips] = useState(0);
  const [statOnTime, setStatOnTime] = useState(0);
  const [statPartners, setStatPartners] = useState(0);

  // Contact Form State (no backend/DB — delivered by FormSubmit)
  const [contactName, setContactName] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactCountry, setContactCountry] = useState('AZ'); // ISO страны для кода телефона
  const [contactPhone, setContactPhone] = useState('');       // локальная часть номера, без кода страны
  const [contactMessage, setContactMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  // Honeypot: скрытое поле, которое заполняют только боты
  const [honeypot, setHoneypot] = useState('');

  // Телефон в блоке контактов: открывает выбор «WhatsApp / позвонить».
  const [phoneMenuOpen, setPhoneMenuOpen] = useState(false);
  const phoneMenuRef = useRef<HTMLDivElement>(null);

  // Metrics section only starts counting once it's actually scrolled into view
  const metricsRef = useRef<HTMLElement>(null);
  const metricsInView = useInView(metricsRef, { once: true, amount: 0.4 });

  // Закрываем меню телефона по клику вне его и по нажатию Esc.
  useEffect(() => {
    if (!phoneMenuOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (phoneMenuRef.current && !phoneMenuRef.current.contains(e.target as Node)) {
        setPhoneMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPhoneMenuOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [phoneMenuOpen]);

  // Auto scroll carousel effect
  // Авто-прокрутка. Зависит от currentSlide → таймер перезапускается при каждой
  // смене слайда (в т.ч. ручной), поэтому после клика не происходит мгновенного
  // «лишнего» сдвига +1 — отсчёт всегда начинается заново.
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % transportSlides.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [currentSlide]);

  // Keep carousel sizing in sync with viewport width
  useEffect(() => {
    const handleResize = () => setIsMobileView(window.innerWidth < 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Отложенное появление шапки: плавно через 2.5 с, либо мгновенно,
  // если пользователь начал скроллить/крутить колесо раньше.
  useEffect(() => {
    let shown = false;
    const reveal = () => {
      if (shown) return;
      shown = true;
      setHeaderVisible(true);
      clearTimeout(timer);
      window.removeEventListener('scroll', reveal);
      window.removeEventListener('wheel', reveal);
      window.removeEventListener('touchmove', reveal);
    };

    const timer = setTimeout(reveal, 2500);
    // wheel/touchmove ловят намерение скролла, даже если страница ещё не сдвинулась
    window.addEventListener('scroll', reveal, { passive: true });
    window.addEventListener('wheel', reveal, { passive: true });
    window.addEventListener('touchmove', reveal, { passive: true });

    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', reveal);
      window.removeEventListener('wheel', reveal);
      window.removeEventListener('touchmove', reveal);
    };
  }, []);

  // Отсчёт цифр 0 → значение за ~3.2 с. Стартует только когда блок метрик
  // реально попал в зону видимости (metricsInView, срабатывает один раз).
  useEffect(() => {
    if (!metricsInView) return;
    const duration = 3200; // 3.2 c
    const easeOut = (t: number) => 1 - Math.pow(1 - t, 3); // замедление к концу
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const e = easeOut(t);
      setStatTrips(Math.round(1500 * e));
      setStatOnTime(Math.round(98 * e));
      setStatPartners(Math.round(50 * e));
      if (t < 1) raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [metricsInView]);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  // Contact submission — delivered by FormSubmit (free, no server / database).
  // ▼ Замените на реальную почту компании. На ПЕРВОЙ отправке FormSubmit пришлёт
  //   на этот адрес письмо со ссылкой активации — по ней нужно один раз кликнуть.
  const CONTACT_EMAIL = "emdlogistics.info@gmail.com";

  const handleContact = async (e: FormEvent) => {
    e.preventDefault();

    // Бот заполнил скрытое поле → тихо «успешно», ничего не отправляем.
    if (honeypot) {
      showToast(translate("contact-success"), 'success');
      setContactName('');
      setContactEmail('');
      setContactPhone('');
      setContactMessage('');
      return;
    }

    // Блокируем одноразовые/временные почты.
    if (isDisposableEmail(contactEmail)) {
      showToast(translate("contact-email-invalid"), 'error');
      return;
    }

    const dial = countries.find((c) => c.iso === contactCountry)?.dial ?? '';
    const fullPhone = `${dial} ${contactPhone}`.trim();

    setIsSending(true);
    try {
      const res = await fetch(`https://formsubmit.co/ajax/${CONTACT_EMAIL}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          phone: fullPhone,
          message: contactMessage,
          _subject: `Emerald Logistics — ${contactName || 'Contact'}`,
          _template: 'table',
          _captcha: 'false',
        }),
      });

      if (res.ok) {
        showToast(translate("contact-success"), 'success');
        setContactName('');
        setContactEmail('');
        setContactPhone('');
        setContactMessage('');
      } else {
        showToast(translate("contact-error"), 'error');
      }
    } catch (error) {
      console.error(error);
      showToast(translate("contact-error"), 'error');
    } finally {
      setIsSending(false);
    }
  };

  const translate = (key: string): string => {
    return dictionary[key]?.[lang] || key;
  };

  const marqueeItems = [
    translate("marquee-1"),
    translate("marquee-2"),
    translate("marquee-3"),
    translate("marquee-4"),
    translate("marquee-5"),
  ];

  return (
    <div className="bg-soft-gray text-dark-green font-sans min-h-screen relative overflow-x-hidden selection:bg-emerald-default selection:text-white">

      {/* Dynamic Toast System */}
      {toast && (
        <div className={`fixed bottom-4 right-4 sm:bottom-10 sm:right-10 z-[200] max-w-[calc(100vw-2rem)] text-white px-4 sm:px-6 py-3 sm:py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-medium text-sm animate-bounce ${
          toast.type === 'error' ? 'bg-red-600' : 'bg-emerald-default'
        }`}>
          {toast.type === 'error'
            ? <AlertCircle className="w-5 h-5 text-white" />
            : <CheckCircle className="w-5 h-5 text-mint-white" />}
          <span>{toast.message}</span>
        </div>
      )}

      {/* FIXED HEADER — появляется с задержкой (см. useEffect выше) */}
      <header
        className={`fixed top-0 left-0 w-full bg-white/95 backdrop-blur-md z-50 border-b border-dark-green/10 transition-opacity duration-1000 ease-in-out ${
          headerVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div className="w-full pl-3 pr-4 sm:pl-4 sm:pr-6 lg:pr-16 xl:pr-24 h-20 flex items-center justify-between gap-4">
          {/* Логотип — прижат к левому краю, клик ведёт на главную */}
          <a href="#hero" className="flex items-center gap-3 group min-w-0">
            <img
              src={logoMark}
              alt="Emerald Logistics"
              className="w-16 h-16 object-contain shrink-0 transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col min-w-0">
              <span className="font-serif text-base font-semibold text-dark-green tracking-tight">Emerald Logistics</span>
              <span className="text-[10px] uppercase tracking-[0.28em] text-emerald-default/80">Multimodal Logistics</span>
            </div>
          </a>

          <nav className="hidden lg:flex items-center gap-8 text-[14px] font-medium text-dark-green/70">
            <a href="#services" className="nav-link">{translate("nav-services")}</a>
            <a href="#about" className="nav-link">{translate("nav-about")}</a>
            <a href="#contact" className="nav-link">{translate("nav-contacts")}</a>
          </nav>

          {/* Правый блок: телефон + переключатель языка (только десктоп lg+) */}
          <div className="hidden lg:flex items-center gap-6 xl:gap-10">
            {/* Телефон — замените номер (href и текст) на реальный */}
            <a href="tel:+994518807545" className="flex items-center gap-2.5 group">
              <span className="w-9 h-9 rounded-full bg-mint-white flex items-center justify-center text-emerald-default group-hover:bg-emerald-default group-hover:text-white transition-colors shrink-0">
                <Phone className="w-4 h-4" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-bold text-dark-green whitespace-nowrap">+994 51 880 75 45</span>
                <span className="text-[10px] uppercase tracking-wider text-dark-green/45 whitespace-nowrap">{translate("header-phone-label")}</span>
              </span>
            </a>

            <div className="flex items-center gap-1 bg-mint-white p-1 rounded-full text-[10px] font-semibold border border-dark-green/10">
              {(['az', 'ru', 'en'] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-2 py-1 rounded-full uppercase transition-all ${
                    lang === l ? 'bg-white text-dark-green shadow-sm font-bold' : 'text-dark-green/50 hover:text-dark-green'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Бургер — только мобильный/планшет (< lg) */}
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            aria-label="Menu"
            aria-expanded={mobileMenuOpen}
            className="lg:hidden w-10 h-10 rounded-full bg-mint-white border border-dark-green/10 flex items-center justify-center text-dark-green hover:border-emerald-default hover:text-emerald-default transition-colors shrink-0"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {/* Мобильное меню (< lg): навигация + телефон + языки */}
        <div
          className={`lg:hidden overflow-hidden bg-white border-t border-dark-green/10 transition-[max-height,opacity] duration-300 ease-in-out ${
            mobileMenuOpen ? 'max-h-[480px] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          <div className="px-5 py-4 flex flex-col">
            {[
              { href: '#services', key: 'nav-services' },
              { href: '#about', key: 'nav-about' },
              { href: '#contact', key: 'nav-contacts' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="py-3 text-[15px] font-semibold text-dark-green border-b border-dark-green/5 hover:text-emerald-default transition-colors"
              >
                {translate(item.key)}
              </a>
            ))}

            {/* Телефон */}
            <a
              href="tel:+994518807545"
              className="flex items-center gap-3 py-4 border-b border-dark-green/5 group"
            >
              <span className="w-9 h-9 rounded-full bg-mint-white flex items-center justify-center text-emerald-default group-hover:bg-emerald-default group-hover:text-white transition-colors shrink-0">
                <Phone className="w-4 h-4" />
              </span>
              <span className="flex flex-col leading-tight">
                <span className="text-sm font-bold text-dark-green">+994 51 880 75 45</span>
                <span className="text-[10px] uppercase tracking-wider text-dark-green/45">{translate("header-phone-label")}</span>
              </span>
            </a>

            {/* Переключатель языков */}
            <div className="flex items-center gap-1 bg-mint-white p-1 rounded-full text-xs font-semibold border border-dark-green/10 self-start mt-4">
              {(['az', 'ru', 'en'] as Language[]).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`px-3 py-1.5 rounded-full uppercase transition-all ${
                    lang === l ? 'bg-white text-dark-green shadow-sm font-bold' : 'text-dark-green/50 hover:text-dark-green'
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <HeroVideo translate={translate} />

      {/* HERO BLOCK FROM AMIN.HTML */}
      <section id="hero" className="relative pt-[110px] pb-16 md:pb-24 overflow-hidden bg-white">
        <Parallax speed={30} className="beam absolute top-0 right-[18%] w-[3px] h-[120%] opacity-70" />
        <Parallax speed={18} className="beam absolute top-0 right-[19.2%] w-[1px] h-[120%] opacity-40" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <Reveal className="lg:col-span-7">
              <h1 className="font-serif text-[44px] sm:text-[64px] md:text-[78px] leading-[0.98] tracking-tight text-dark-green">
                <span className="block">{translate("hero-line-1")}</span>
                <span className="block italic text-emerald-default">{translate("hero-line-2")}</span>
              </h1>
            </Reveal>
            <Reveal className="lg:col-span-5 lg:pb-3" delay={0.15}>
              <p className="label text-dark-green/70 leading-[1.7] max-w-sm">{translate("hero-subtitle")}</p>
              <div className="flex items-center gap-4 mt-8">
                <div className="flex -space-x-3">
                  <span className="w-10 h-10 rounded-full bg-mint-white border border-emerald-default/25 flex items-center justify-center text-emerald-default"><Truck className="w-4 h-4" /></span>
                  <span className="w-10 h-10 rounded-full bg-mint-white border border-emerald-default/25 flex items-center justify-center text-emerald-default"><Plane className="w-4 h-4" /></span>
                  <span className="w-10 h-10 rounded-full bg-mint-white border border-emerald-default/25 flex items-center justify-center text-emerald-default"><Ship className="w-4 h-4" /></span>
                  <span className="w-10 h-10 rounded-full bg-mint-white border border-emerald-default/25 flex items-center justify-center text-emerald-default"><Train className="w-4 h-4" /></span>
                  <span className="w-10 h-10 rounded-full bg-emerald-default text-white flex items-center justify-center text-[12px] font-semibold">+20</span>
                </div>
                <span className="text-[13px] text-dark-green/55 font-medium max-w-[180px] leading-snug">{translate("hero-partners")}</span>
              </div>
            </Reveal>
          </div>

          <Reveal className="mt-16 md:mt-24 relative" delay={0.2}>
            <div className="carousel-3d mx-auto">
              <button
                onClick={() => setCurrentSlide((prev) => (prev - 1 + transportSlides.length) % transportSlides.length)}
                className="absolute left-1 sm:left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full border border-dark-green/15 bg-white text-dark-green hover:border-emerald-default hover:text-emerald-default transition-colors shadow-sm"
              >
                <ChevronLeft className="w-5 h-5 mx-auto" />
              </button>
              <button
                onClick={() => setCurrentSlide((prev) => (prev + 1) % transportSlides.length)}
                className="absolute right-1 sm:right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 w-12 h-12 rounded-full border border-dark-green/15 bg-white text-dark-green hover:border-emerald-default hover:text-emerald-default transition-colors shadow-sm"
              >
                <ChevronRight className="w-5 h-5 mx-auto" />
              </button>

              <div className="carousel-stage">
                {transportSlides.map((slide, i) => {
                  let offset = i - currentSlide;
                  if (offset < -1) offset += transportSlides.length;
                  if (offset > 2) offset -= transportSlides.length;

                  let xVal = 0;
                  let scaleVal = 1;
                  let zIndexVal = 10;
                  let opacityVal = 1;
                  let rotateYVal = 0;

                  if (offset === 1) {
                    xVal = isMobileView ? 130 : 280;
                    scaleVal = 0.75;
                    zIndexVal = 5;
                    opacityVal = 0.55;
                    rotateYVal = -15;
                  } else if (offset === -1) {
                    xVal = isMobileView ? -130 : -280;
                    scaleVal = 0.75;
                    zIndexVal = 5;
                    opacityVal = 0.55;
                    rotateYVal = 15;
                  } else if (offset !== 0) {
                    opacityVal = 0;
                    zIndexVal = 1;
                    scaleVal = 0.5;
                  }

                  return (
                    <div
                      key={slide.id}
                      className="card3d"
                      style={{
                        width: isMobileView ? '260px' : '480px',
                        height: isMobileView ? '160px' : '300px',
                        transform: `translateX(${xVal}px) translate(-50%, -50%) scale(${scaleVal}) rotateY(${rotateYVal}deg)`,
                        zIndex: zIndexVal,
                        opacity: opacityVal,
                      }}
                      onClick={() => setCurrentSlide(i)}
                    >
                      <div className="plate">
                        <img
                          src={slide.image}
                          className="w-full h-full object-cover"
                          style={{ objectPosition: slide.focus || 'center' }}
                          alt={slide.captions[lang]}
                          decoding="async"
                        />
                        <div className="glass" />
                      </div>
                      <div className="floor-shadow" />
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="text-center mt-4">
              <span className="font-serif italic text-lg sm:text-xl md:text-3xl text-dark-green font-semibold tracking-wide">
                {transportSlides[currentSlide].captions[lang]}
              </span>
            </div>

            <div className="flex items-center justify-center gap-2 mt-6">
              {transportSlides.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all ${
                    idx === currentSlide ? 'w-8 bg-emerald-default' : 'w-2 bg-dark-green/20'
                  }`}
                />
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* INFINITE MARQUEE */}
      <section className="py-4 sm:py-5 overflow-hidden">
        <Reveal className="mx-3 sm:mx-6 rounded-[28px] border border-emerald-default/10 bg-white/80 backdrop-blur-sm shadow-[0_12px_35px_rgba(11,31,23,0.06)] overflow-hidden py-3 sm:py-4">
          <div
            className="marquee-track flex whitespace-nowrap font-semibold text-[11px] sm:text-xs md:text-sm text-dark-green tracking-[0.24em] uppercase will-change-transform"
            style={{ maskImage: 'linear-gradient(90deg, transparent, black 3%, black 97%, transparent)' }}
          >
            <div className="flex items-center gap-12 sm:gap-16 shrink-0">
              {marqueeItems.map((item, index) => (
                <div key={`marquee-${index}`} className="flex items-center">
                  <span className="px-2 py-1 rounded-full bg-emerald-default/8 whitespace-nowrap">
                    {item}
                  </span>
                  {index === marqueeItems.length - 1 && <span className="w-4 sm:w-6" aria-hidden="true" />}
                </div>
              ))}
            </div>
            <div className="flex items-center gap-12 sm:gap-16 shrink-0" aria-hidden="true">
              {marqueeItems.map((item, index) => (
                <div key={`marquee-dup-${index}`} className="flex items-center">
                  <span className="px-2 py-1 rounded-full bg-emerald-default/8 whitespace-nowrap">
                    {item}
                  </span>
                  {index === marqueeItems.length - 1 && <span className="w-4 sm:w-6" aria-hidden="true" />}
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* SERVICES / MODES SECTION */}
      <section id="services" className="py-20 sm:py-24 bg-soft-gray scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Reveal className="max-w-3xl mb-10 sm:mb-16">
            <p className="text-xs font-bold text-emerald-default tracking-widest uppercase mb-3">{translate("services-tag")}</p>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-dark-green mb-4 text-balance">{translate("services-title")}</h2>
            <p className="text-sm md:text-base text-dark-green/70 leading-relaxed max-w-2xl break-words">{translate("services-desc")}</p>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
            {[
              { icon: Truck, title: 'serv-1-title', desc: 'serv-1-desc' },
              { icon: Plane, title: 'serv-2-title', desc: 'serv-2-desc' },
              { icon: Ship, title: 'serv-3-title', desc: 'serv-3-desc' },
              { icon: Train, title: 'serv-4-title', desc: 'serv-4-desc' },
            ].map(({ icon: Icon, title, desc }, i) => {
              const active = activeService === i;
              return (
                <Reveal
                  key={title}
                  delay={i * 0.1}
                  hoverLift
                  lifted={active}
                  onClick={() => setActiveService(i)}
                  className={`p-8 rounded-3xl border transition-[border-color,box-shadow] duration-300 shadow-sm flex flex-col justify-between group cursor-pointer ${
                    active
                      ? 'bg-white border-emerald-default shadow-xl'
                      : 'bg-white border-dark-green/5 hover:border-emerald-default hover:shadow-xl'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between mb-8">
                      <span className="font-serif italic text-emerald-default text-lg font-semibold">{`0${i + 1}/`}</span>
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors duration-300 ${
                        active
                          ? 'bg-emerald-default text-white'
                          : 'bg-mint-white text-emerald-default group-hover:bg-emerald-default group-hover:text-white'
                      }`}>
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                    <h3 className="font-serif text-xl font-bold text-dark-green mb-3">{translate(title)}</h3>
                    <p className="text-sm leading-relaxed text-dark-green/70 break-words">{translate(desc)}</p>
                  </div>
                  <div className={`mt-8 flex items-center text-xs font-bold text-emerald-default transition-all ${
                    active ? 'gap-4' : 'gap-2 group-hover:gap-4'
                  }`}>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="py-20 sm:py-24 bg-white scroll-mt-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">

            {/* Text side */}
            <Reveal>
              <p className="text-xs font-bold text-emerald-default tracking-widest uppercase mb-3">{translate("about-tag")}</p>
              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-dark-green mb-6 text-balance">{translate("about-title")}</h2>
              <p className="text-sm md:text-base text-dark-green/70 leading-relaxed mb-10 break-words">{translate("about-desc")}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="border-l-2 border-emerald-default pl-4">
                  <h4 className="font-serif text-lg font-bold text-dark-green mb-1">{translate("about-metric-1-title")}</h4>
                  <p className="text-sm text-dark-green/70 leading-relaxed break-words">{translate("about-metric-1-desc")}</p>
                </div>
                <div className="border-l-2 border-emerald-default pl-4">
                  <h4 className="font-serif text-lg font-bold text-dark-green mb-1">{translate("about-metric-2-title")}</h4>
                  <p className="text-sm text-dark-green/70 leading-relaxed break-words">{translate("about-metric-2-desc")}</p>
                </div>
              </div>
            </Reveal>

            {/* Visual side */}
            <Parallax speed={28}>
              <Reveal className="relative overflow-hidden rounded-3xl shadow-2xl group h-[320px] md:h-[420px] hover:shadow-[0_24px_60px_rgba(11,31,23,0.16)] transition-shadow duration-500" delay={0.15}>
                <div className="absolute inset-0 bg-emerald-default/20 mix-blend-color z-10 pointer-events-none"></div>
                <div className="absolute inset-0 bg-dark-green/10 mix-blend-multiply z-10 pointer-events-none"></div>
                <img
                  src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=70&w=700"
                  className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  alt="Logistics terminal"
                  loading="lazy"
                  decoding="async"
                />
              </Reveal>
            </Parallax>

          </div>
        </div>
      </section>

      {/* METRICS SECTION */}
      <section id="metrics" ref={metricsRef} className="py-20 bg-emerald-dark text-white relative overflow-hidden scroll-mt-24">
        <Parallax speed={35} className="absolute top-0 right-0 w-80 h-80 bg-white/5 rounded-full blur-3xl pointer-events-none" />
        <Parallax speed={22} className="absolute bottom-0 left-0 w-64 h-64 bg-black/20 rounded-full blur-2xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <Reveal delay={0}>
              <span className="font-serif text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight block mb-2">{statTrips.toLocaleString('ru-RU')}+</span>
              <span className="text-[10px] md:text-xs font-semibold text-emerald-light uppercase tracking-widest">{translate("stats-1-desc")}</span>
            </Reveal>
            <Reveal delay={0.1}>
              <span className="font-serif text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight block mb-2">{statOnTime}%</span>
              <span className="text-[10px] md:text-xs font-semibold text-emerald-light uppercase tracking-widest">{translate("stats-2-desc")}</span>
            </Reveal>
            <Reveal delay={0.2}>
              <span className="font-serif text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight block mb-2">24/7</span>
              <span className="text-[10px] md:text-xs font-semibold text-emerald-light uppercase tracking-widest">{translate("stats-3-desc")}</span>
            </Reveal>
            <Reveal delay={0.3}>
              <span className="font-serif text-3xl md:text-5xl lg:text-6xl font-extrabold tracking-tight block mb-2">{statPartners}+</span>
              <span className="text-[10px] md:text-xs font-semibold text-emerald-light uppercase tracking-widest">{translate("stats-4-desc")}</span>
            </Reveal>
          </div>
        </div>
      </section>

      {/* CONTACT US — minimalist, no backend (mailto). Fly-in animations. */}
      <section id="contact" className="relative py-20 sm:py-28 bg-soft-gray border-b border-dark-green/5 scroll-mt-24 overflow-hidden">
        {/* Decorative soft beams */}
        <Parallax speed={26} className="beam absolute top-0 left-[12%] w-[2px] h-[120%] opacity-50" />
        <Parallax speed={16} className="beam absolute top-0 right-[16%] w-[1px] h-[120%] opacity-40" />

        <div className="max-w-6xl mx-auto px-4 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">

            {/* Left — heading + direct contact details (fly in from the left) */}
            <motion.div
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
              variants={{ show: { transition: { staggerChildren: 0.12 } } }}
            >
              <motion.h2
                variants={flyLeft}
                className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-dark-green mb-4 text-balance"
              >
                {translate("contact-title")}
              </motion.h2>
              <motion.p
                variants={flyLeft}
                className="text-sm sm:text-base text-dark-green/70 leading-relaxed max-w-md mb-10 break-words"
              >
                {translate("contact-desc")}
              </motion.p>

              <motion.h3
                variants={flyLeft}
                className="text-[11px] font-bold text-dark-green/50 tracking-[0.24em] uppercase mb-5"
              >
                {translate("contact-reach")}
              </motion.h3>

              <div className="space-y-3">
                {/* Email — замените href и текст на реальные */}
                <motion.a
                  variants={flyLeft}
                  href="mailto:emdlogistics.info@gmail.com"
                  onClick={() => setActiveContact(0)}
                  className={`group flex items-center gap-4 p-4 rounded-2xl bg-white border transition-all duration-300 ${
                    activeContact === 0
                      ? 'border-emerald-default/40 shadow-lg'
                      : 'border-dark-green/5 hover:border-emerald-default/40 hover:shadow-lg'
                  }`}
                >
                  <span className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors duration-300 ${
                    activeContact === 0
                      ? 'bg-emerald-default text-white'
                      : 'bg-mint-white text-emerald-default group-hover:bg-emerald-default group-hover:text-white'
                  }`}>
                    <Mail className="w-5 h-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold text-dark-green/40 uppercase tracking-widest">{translate("contact-email-label")}</span>
                    <span className="block text-sm font-semibold text-dark-green truncate">emdlogistics.info@gmail.com</span>
                  </span>
                </motion.a>

                {/* Телефон — открывает выбор: WhatsApp или обычный звонок. */}
                <motion.div variants={flyLeft} ref={phoneMenuRef} className="relative">
                  <button
                    type="button"
                    onClick={() => { setActiveContact(1); setPhoneMenuOpen((v) => !v); }}
                    aria-expanded={phoneMenuOpen}
                    aria-haspopup="menu"
                    className={`w-full text-left group flex items-center gap-4 p-4 rounded-2xl bg-white border transition-all duration-300 ${
                      activeContact === 1 || phoneMenuOpen
                        ? 'border-emerald-default/40 shadow-lg'
                        : 'border-dark-green/5 hover:border-emerald-default/40 hover:shadow-lg'
                    }`}
                  >
                    <span className={`w-11 h-11 shrink-0 rounded-xl flex items-center justify-center transition-colors duration-300 ${
                      activeContact === 1 || phoneMenuOpen
                        ? 'bg-emerald-default text-white'
                        : 'bg-mint-white text-emerald-default group-hover:bg-emerald-default group-hover:text-white'
                    }`}>
                      <Phone className="w-5 h-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[10px] font-bold text-dark-green/40 uppercase tracking-widest">{translate("contact-phone-label")}</span>
                      <span className="block text-sm font-semibold text-dark-green truncate">+994 51 880 75 45</span>
                    </span>
                    <ChevronDown className={`w-4 h-4 shrink-0 text-dark-green/40 transition-transform duration-300 ${phoneMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {phoneMenuOpen && (
                      <motion.div
                        role="menu"
                        initial={{ opacity: 0, y: -8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -8, scale: 0.98 }}
                        transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                        className="absolute left-0 right-0 top-full mt-2 z-20 rounded-2xl bg-white border border-dark-green/10 shadow-xl overflow-hidden"
                      >
                        <a
                          role="menuitem"
                          href="https://wa.me/994518807545"
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => setPhoneMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3.5 hover:bg-mint-white transition-colors"
                        >
                          <span className="w-9 h-9 shrink-0 rounded-lg bg-[#25D366]/10 text-[#25D366] flex items-center justify-center">
                            <MessageCircle className="w-5 h-5" />
                          </span>
                          <span className="text-sm font-semibold text-dark-green">WhatsApp</span>
                        </a>
                        <a
                          role="menuitem"
                          href="tel:+994518807545"
                          onClick={() => setPhoneMenuOpen(false)}
                          className="flex items-center gap-3 px-4 py-3.5 border-t border-dark-green/5 hover:bg-mint-white transition-colors"
                        >
                          <span className="w-9 h-9 shrink-0 rounded-lg bg-emerald-default/10 text-emerald-default flex items-center justify-center">
                            <Phone className="w-5 h-5" />
                          </span>
                          <span className="text-sm font-semibold text-dark-green">{translate("contact-call")}</span>
                        </a>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>

                {/* Адрес — замените текст на реальный */}
                <motion.div
                  variants={flyLeft}
                  className="group flex items-center gap-4 p-4 rounded-2xl bg-white border border-dark-green/5"
                >
                  <span className="w-11 h-11 shrink-0 rounded-xl bg-mint-white flex items-center justify-center text-emerald-default">
                    <MapPin className="w-5 h-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[10px] font-bold text-dark-green/40 uppercase tracking-widest">{translate("contact-address-label")}</span>
                    <span className="block text-sm font-semibold text-dark-green">{translate("footer-address")}</span>
                  </span>
                </motion.div>
              </div>
            </motion.div>

            {/* Right — message form (fly in from the right). Opens the visitor's mail app. */}
            <motion.form
              onSubmit={handleContact}
              initial={{ opacity: 0, x: 60 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="bg-white/85 backdrop-blur-sm p-6 sm:p-8 md:p-10 rounded-3xl border border-dark-green/10 shadow-[0_16px_50px_rgba(11,31,23,0.08)] space-y-5"
            >
              {/* Honeypot — скрыто от людей, заполняется ботами */}
              <input
                type="text"
                name="_honey"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-bold text-dark-green/60 uppercase mb-2">{translate("form-name")}</label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    required
                    placeholder={translate("form-name-placeholder")}
                    className="w-full bg-soft-gray border border-dark-green/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-default focus:ring-1 focus:ring-emerald-default outline-none transition-all"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-dark-green/60 uppercase mb-2">{translate("form-email")}</label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    required
                    placeholder="email@example.com"
                    className="w-full bg-soft-gray border border-dark-green/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-default focus:ring-1 focus:ring-emerald-default outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-dark-green/60 uppercase mb-2">{translate("form-phone")}</label>
                <div className="flex gap-2 sm:gap-3">
                  {/* Код страны — зафиксирован выбором, в поле вводится только локальная часть */}
                  <CountrySelect
                    value={contactCountry}
                    onChange={setContactCountry}
                    searchPlaceholder={lang === 'ru' ? 'Поиск страны…' : lang === 'az' ? 'Ölkə axtar…' : 'Search country…'}
                  />
                  <input
                    type="tel"
                    inputMode="numeric"
                    value={contactPhone}
                    // Оставляем только цифры и пробелы и срезаем ведущие нули (транковый префикс),
                    // чтобы нельзя было вписать номер целиком вида 0552476220.
                    onChange={(e) =>
                      setContactPhone(e.target.value.replace(/[^\d\s]/g, '').replace(/^[0\s]+/, ''))
                    }
                    required
                    placeholder={phoneMask(countries.find((c) => c.iso === contactCountry)?.len ?? 0)}
                    className="flex-1 min-w-0 bg-soft-gray border border-dark-green/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-default focus:ring-1 focus:ring-emerald-default outline-none transition-all"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-dark-green/60 uppercase mb-2">{translate("form-msg")}</label>
                <textarea
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  required
                  rows={5}
                  placeholder={translate("form-msg")}
                  className="w-full bg-soft-gray border border-dark-green/10 rounded-xl px-4 py-3 text-sm focus:border-emerald-default focus:ring-1 focus:ring-emerald-default outline-none transition-all resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={isSending}
                className="btn-fill btn-fill-emerald w-full py-4 bg-emerald-default text-white font-bold tracking-widest uppercase rounded-xl transition-colors shadow-lg hover:shadow-emerald-default/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <span>{isSending ? translate("contact-sending") : translate("form-submit")}</span>
                <Send className={`w-4 h-4 ${isSending ? 'animate-pulse' : ''}`} />
              </button>

              <p className="flex items-center justify-center gap-2 text-[11px] text-dark-green/45 pt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-default animate-pulse-glow" />
                {translate("contact-hours-label")}: {translate("contact-hours-value")}
              </p>
            </motion.form>

          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-dark-green text-white pt-16 pb-10 border-t border-white/5">
        <div className="max-w-7xl mx-auto px-6">
          <Reveal className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8">

            {/* Brand column */}
            <div className="lg:col-span-1">
              <div className="flex items-center gap-3 mb-5">
                <img
                  src={logoMark}
                  alt="Emerald Logistics"
                  className="w-16 h-16 object-contain shrink-0"
                />
                <div className="flex flex-col">
                  <span className="font-serif text-base font-semibold text-white tracking-tight">Emerald Logistics</span>
                  <span className="text-[10px] uppercase tracking-[0.28em] text-emerald-light/80">Multimodal Logistics</span>
                </div>
              </div>
              <p className="text-sm text-white/50 leading-relaxed max-w-xs">{translate("footer-tagline")}</p>
            </div>

            {/* Company / Contacts column */}
            <div>
              <h4 className="font-serif text-lg font-bold text-white mb-6">{translate("footer-company")}</h4>
              <ul className="space-y-5 text-sm">
                {/* Адрес — замените текст ниже на реальный */}
                <li className="flex items-start gap-3">
                  <span className="mt-0.5 w-8 h-8 shrink-0 rounded-full border border-emerald-default/40 flex items-center justify-center text-emerald-light">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <span className="text-white/60 leading-relaxed">{translate("footer-address")}</span>
                </li>
                {/* Email — замените на реальный адрес почты */}
                <li className="flex items-center gap-3">
                  <span className="w-8 h-8 shrink-0 rounded-full border border-emerald-default/40 flex items-center justify-center text-emerald-light">
                    <Mail className="w-4 h-4" />
                  </span>
                  <a href="mailto:emdlogistics.info@gmail.com" className="text-white/60 hover:text-emerald-light transition-colors">
                    emdlogistics.info@gmail.com
                  </a>
                </li>
                {/* Телефон — замените на реальный номер (и href, и текст) */}
                <li className="flex items-center gap-3">
                  <span className="w-8 h-8 shrink-0 rounded-full border border-emerald-default/40 flex items-center justify-center text-emerald-light">
                    <Phone className="w-4 h-4" />
                  </span>
                  <a href="tel:+994518807545" className="text-white/60 hover:text-emerald-light transition-colors">
                    +994 51 880 75 45
                  </a>
                </li>
              </ul>
            </div>

            {/* Services column — spans two grid columns to hold a 2-col list */}
            <div className="lg:col-span-2">
              <h4 className="font-serif text-lg font-bold text-white mb-6">{translate("footer-services")}</h4>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4 text-sm">
                {[
                  { icon: Truck, key: "serv-1-title" },
                  { icon: Plane, key: "serv-2-title" },
                  { icon: Ship, key: "serv-3-title" },
                  { icon: Train, key: "serv-4-title" }
                ].map(({ icon: Icon, key }) => (
                  <li key={key}>
                    <a href="#services" className="group flex items-center gap-3 text-white/60 hover:text-emerald-light transition-colors">
                      <Icon className="w-4 h-4 text-emerald-default group-hover:text-emerald-light transition-colors" />
                      <span>{translate(key)}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>

          {/* Bottom bar */}
          <div className="mt-14 pt-6 border-t border-white/10">
            <p className="text-xs text-white/40 tracking-wide text-center">
              {translate("footer-copy")}
            </p>
          </div>
        </div>
      </footer>

    </div>
  );
}
