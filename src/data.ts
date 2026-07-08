import { Dictionary } from './types.ts';
import roadImage from './assets/transport/road.jpg';
import airImage from './assets/transport/air.jpg';
import oceanImage from './assets/transport/ocean.jpg';
import railImage from './assets/transport/rail.jpg';

export const dictionary: Dictionary = {
  // Navigation
  "nav-services": {
    ru: "Услуги",
    az: "Xidmətlər",
    en: "Services"
  },
  "nav-about": {
    ru: "О нас",
    az: "Haqqımızda",
    en: "About Us"
  },
  "nav-metrics": {
    ru: "Метрики",
    az: "Metriklər",
    en: "Metrics"
  },
  "nav-contacts": {
    ru: "Контакты",
    az: "Əlaqə",
    en: "Contacts"
  },
  // Hero Section
  "hero-badge": {
    ru: "+20 лет на рынке",
    az: "+20 il fəaliyyətdə",
    en: "+20 years active"
  },
  "hero-line-1": {
    ru: "Надёжная логистика",
    az: "Etibarlı logistika",
    en: "Reliable logistics"
  },
  "hero-line-2": {
    ru: "любым видом транспорта",
    az: "hər növ nəqliyyat ilə",
    en: "by every mode of transport"
  },
  "hero-subtitle": {
    ru: "Мультимодальные перевозки через Средний коридор, порт Алят и железнодорожное сообщение с Азербайджаном",
    az: "Orta Dəhliz, Ələt limanı və Azərbaycanla dəmir yolu əlaqəsi vasitəsilə multimodal daşımalar",
    en: "Multimodal transportation via the Middle Corridor, Port of Alyat, and rail connections across Azerbaijan"
  },
  "hero-partners": {
    ru: "Партнёрская сеть перевозчиков и терминалов",
    az: "Daşıyıcı və terminalların tərəfdaş şəbəkəsi",
    en: "Partner network of carriers and terminals"
  },

  // Hero Video Section
  "hero-video-tagline": {
    ru: "любой маршрут, любой транспорт",
    az: "hər marşrut, hər nəqliyyat",
    en: "every route, every mode"
  },
  "hero-video-subtitle": {
    ru: "Ваше готовое решение в перевозках",
    az: "Daşımalarda hazır həlliniz",
    en: "Your ready-made transportation solution"
  },

  // Marquee
  "marquee-1": {
    ru: "● Стратегический хаб: Баку, Азербайджан",
    az: "● Strateji qovşaq: Bakı, Azərbaycan",
    en: "● Strategic Hub: Baku, Azerbaijan"
  },
  "marquee-2": {
    ru: "● Средний коридор оптимизирован",
    az: "● Orta Dəhliz optimallaşdırılıb",
    en: "● Middle Corridor Optimized"
  },
  "marquee-3": {
    ru: "● Прямое железнодорожное сообщение",
    az: "● Birbaşa dəmir yolu əlaqəsi",
    en: "● Direct Rail Connection"
  },
  "marquee-4": {
    ru: "● Доступ к СЭЗ Алят",
    az: "● Ələt AFZ-yə çıxış",
    en: "● Access to Alyat FEZ"
  },
  "marquee-5": {
    ru: "● Мультимодальная логистика премиум-класса",
    az: "● Premium multimodal logistika",
    en: "● Premium Multimodal Logistics"
  },

  // Services
  "services-tag": {
    ru: "// ВИДЫ ПЕРЕВОЗОК",
    az: "// DAŞIMA NÖVLƏRİ",
    en: "// TYPES OF FREIGHT"
  },
  "services-title": {
    ru: "Логистика для каждого маршрута",
    az: "Hər bir marşrut üçün logistika",
    en: "Logistics for Every Route"
  },
  "services-desc": {
    ru: "От автодорог до Каспийского моря — Emerald Logistics закрывает любой участок цепи поставок через Азербайджан.",
    az: "Avtomobil yollarından Xəzər dənizinə qədər — Emerald Logistics Azərbaycan vasitəsilə təchizat zəncirinin hər bir hissəsini təmin edir.",
    en: "From highways to the Caspian Sea — Emerald Logistics covers every segment of the supply chain through Azerbaijan."
  },

  // Modality Cards
  "serv-1-title": {
    ru: "Автоперевозки",
    az: "Avtomobil daşımaları",
    en: "Road Freight"
  },
  "serv-1-desc": {
    ru: "Доставка фурами и контейнеровозами по территории Азербайджана и сопредельных стран, включая выход в СЭЗ Алят и пограничные терминалы.",
    az: "Ələt AFZ və sərhəd terminallarına çıxış daxil olmaqla, Azərbaycan və qonşu ölkələr ərazisində yük maşınları ilə çatdırılma.",
    en: "Delivery by trucks and container carriers across Azerbaijan and neighboring countries, including access to Alyat FEZ and border terminals."
  },
  "serv-2-title": {
    ru: "Авиаперевозки",
    az: "Hava daşımaları",
    en: "Air Freight"
  },
  "serv-2-desc": {
    ru: "Срочная доставка ценных и скоропортящихся грузов через международный аэропорт им. Гейдара Алиева (Баку) с полным таможенным сопровождением.",
    az: "Heydər Əliyev adına Beynəlxalq Hava Limanı (Bakı) vasitəsilə tam gömrük rəsmiləşdirilməsi ilə qiymətli və tez xarab olan yüklərin təcili çatdırılması.",
    en: "Urgent delivery of high-value and perishable goods via Heydar Aliyev International Airport (Baku) with comprehensive customs clearance."
  },
  "serv-3-title": {
    ru: "Морские перевозки",
    az: "Dəniz daşımaları",
    en: "Ocean Freight"
  },
  "serv-3-desc": {
    ru: "Фидерные и паромные перевозки через Бакинский международный морской порт (Алят) с прямыми линиями на Актау и Туркменбаши.",
    az: "Bakı Beynəlxalq Dəniz Ticarət Limanı (Ələt) vasitəsilə Aktau və Türkmənbaşı limanlarına birbaşa xətlərlə fider və bərə daşımaları.",
    en: "Feeder and ferry transport via Baku International Sea Trade Port (Alyat) with direct routes to Aktau and Turkmenbashi."
  },
  "serv-4-title": {
    ru: "Ж/Д перевозки",
    az: "Dəmiryol daşımaları",
    en: "Rail Freight"
  },
  "serv-4-desc": {
    ru: "Контейнерные экспресс-перевозки по железной дороге, связывающие Китай, Центральную Азию и Европу через Азербайджан.",
    az: "Çin, Mərkəzi Asiya və Avropanı Azərbaycan üzərindən birləşdirən sürətli dəmir yolu konteyner daşımaları.",
    en: "Express container rail services linking China, Central Asia, and Europe through Azerbaijan."
  },

  // About Section
  "about-tag": {
    ru: "// ГЕОГРАФИЧЕСКОЕ ПРЕИМУЩЕСТВО",
    az: "// COĞRAFİ ÜSTÜNLÜK",
    en: "// GEOGRAPHICAL ADVANTAGE"
  },
  "about-title": {
    ru: "Управляем логистикой Шёлкового пути",
    az: "İpək Yolu logistikasını idarə edirik",
    en: "Managing Silk Road Logistics"
  },
  "about-desc": {
    ru: "Emerald Logistics базируется в Баку и работает на геометрическом перекрёстке торговли Восток-Запад. Мы обеспечиваем надёжную мультимодальную маршрутизацию для проектных грузов, ценных товаров и негабаритных перевозок по всему Кавказско-Каспийскому региону.",
    az: "Emerald Logistics Bakıda yerləşir və Şərq-Qərb ticarətinin həndəsi kəsişməsində fəaliyyət göstərir. Biz Qafqaz-Xəzər regionunda layihə yükləri, qiymətli mallar və irihəcmli daşımalar üçün etibarlı multimodal marşrutlaşdırma təmin edirik.",
    en: "Emerald Logistics is headquartered in Baku, operating at the crossroads of East-West trade. We provide reliable multimodal routing for project cargo, high-value goods, and oversized freight across the Caucasus-Caspian region."
  },
  "about-metric-1-title": {
    ru: "Узел Алят",
    az: "Ələt Qovşağı",
    en: "Alyat Hub"
  },
  "about-metric-1-desc": {
    ru: "Прямая интеграция с СЭЗ Алят и Бакинским международным морским портом.",
    az: "Ələt Azad İqtisadi Zonası və Bakı Beynəlxalq Dəniz Ticarət Limanı ilə birbaşa inteqrasiya.",
    en: "Direct integration with Alyat FEZ and Baku International Sea Trade Port."
  },
  "about-metric-2-title": {
    ru: "Ж/Д коридор",
    az: "Dəmir yolu dəhlizi",
    en: "Rail Corridor"
  },
  "about-metric-2-desc": {
    ru: "Оптимизированная железнодорожная логистика по международным направлениям.",
    az: "Beynəlxalq istiqamətlər üzrə optimallaşdırılmış dəmir yolu logistikası.",
    en: "Optimized railway logistics along international routes."
  },

  // Statistics
  "stats-1-desc": {
    ru: "выполненных рейсов в год",
    az: "illik tamamlanmış reyslər",
    en: "completed trips per year"
  },
  "stats-2-desc": {
    ru: "доставок точно в срок",
    az: "vaxtında çatdırılma",
    en: "on-time deliveries"
  },
  "stats-3-desc": {
    ru: "связь с личным менеджером",
    az: "şəxsi menecerlə əlaqə",
    en: "personal manager access"
  },
  "stats-4-desc": {
    ru: "проверенных партнёров-перевозчиков",
    az: "yoxlanılmış daşıyıcı-tərəfdaşlar",
    en: "vetted carrier partners"
  },

  // Contacts
  "contact-tag": {
    ru: "// ОБРАБОТКА ЗАПРОСА",
    az: "// SORĞUNUN QƏBULU",
    en: "// REQUEST PROCESSING"
  },
  "contact-title": {
    ru: "Свяжитесь с нами",
    az: "Bizimlə əlaqə saxlayın",
    en: "Contact Us"
  },
  "contact-desc": {
    ru: "Расскажите о вашем грузе и маршруте — наша команда в Баку ответит в течение 15 минут.",
    az: "Yükünüz və marşrutunuz barədə bizə yazın — Bakıdakı komandamız 15 dəqiqə ərzində cavab verəcək.",
    en: "Tell us about your cargo and route — our team in Baku will reply within 15 minutes."
  },
  "contact-reach": {
    ru: "Прямые контакты",
    az: "Birbaşa əlaqə",
    en: "Reach us directly"
  },
  "contact-email-label": {
    ru: "Электронная почта",
    az: "E-poçt",
    en: "Email"
  },
  "contact-phone-label": {
    ru: "Телефон",
    az: "Telefon",
    en: "Phone"
  },
  "contact-address-label": {
    ru: "Офис",
    az: "Ofis",
    en: "Office"
  },
  "contact-hours-label": {
    ru: "Часы работы",
    az: "İş saatları",
    en: "Working hours"
  },
  "contact-hours-value": {
    ru: "Пн–Сб, 09:00–19:00",
    az: "B.e–Ş, 09:00–19:00",
    en: "Mon–Sat, 09:00–19:00"
  },
  "contact-sending": {
    ru: "Отправка…",
    az: "Göndərilir…",
    en: "Sending…"
  },
  "contact-success": {
    ru: "Заявка отправлена! Мы свяжемся с вами.",
    az: "Sorğu göndərildi! Sizinlə əlaqə saxlayacağıq.",
    en: "Message sent! We'll get back to you."
  },
  "contact-error": {
    ru: "Не удалось отправить. Попробуйте ещё раз.",
    az: "Göndərmək alınmadı. Yenidən cəhd edin.",
    en: "Couldn't send. Please try again."
  },
  "contact-email-invalid": {
    ru: "Укажите постоянный email — одноразовые адреса не принимаются.",
    az: "Daimi e-poçt ünvanı daxil edin — birdəfəlik ünvanlar qəbul edilmir.",
    en: "Please use a permanent email — disposable addresses aren't accepted."
  },
  "form-phone": {
    ru: "Ваш телефон",
    az: "Telefon nömrəniz",
    en: "Your Phone"
  },
  "form-name-placeholder": {
    ru: "Имя или название компании",
    az: "Ad və ya şirkət adı",
    en: "Name or company"
  },
  "header-phone-label": {
    ru: "Информационный центр",
    az: "İnformasiya mərkəzi",
    en: "Information Center"
  },
  "contact-call": {
    ru: "Позвонить",
    az: "Zəng et",
    en: "Call"
  },

  // Form Fields
  "form-name": {
    ru: "Ваше имя",
    az: "Adınız",
    en: "Your Name"
  },
  "form-email": {
    ru: "Ваш Email",
    az: "E-poçtunuz",
    en: "Your Email"
  },
  "form-msg": {
    ru: "Опишите маршрут, вес и объем груза",
    az: "Yükün həcmini, çəkisini və istədiyiniz marşrutu qeyd edin",
    en: "Describe route, weight, and volume of the cargo"
  },
  "form-submit": {
    ru: "Отправить запрос",
    az: "Sorğu göndər",
    en: "Submit Request"
  },
  "form-calculating": {
    ru: "Вычисляем...",
    az: "Hesablanır...",
    en: "Calculating..."
  },

  // Footer
  "footer-company": {
    ru: "Компания",
    az: "Şirkət",
    en: "Company"
  },
  "footer-services": {
    ru: "Услуги",
    az: "Xidmətlər",
    en: "Services"
  },
  "footer-address": {
    ru: "Баку, Азербайджан",
    az: "Bakı, Azərbaycan",
    en: "Baku, Azerbaijan"
  },
  "footer-tagline": {
    ru: "Мультимодальная логистика через Средний коридор и порт Алят.",
    az: "Orta Dəhliz və Ələt limanı vasitəsilə multimodal logistika.",
    en: "Multimodal logistics via the Middle Corridor and Port of Alyat."
  },
  "footer-copy": {
    ru: "© 2026 Emerald Logistics. Азербайджан. Все права защищены.",
    az: "© 2026 Emerald Logistics. Azərbaycan. Bütün hüquqlar qorunur.",
    en: "© 2026 Emerald Logistics. Azerbaijan. All rights reserved."
  },

  "quote-success-toast": {
    ru: "Расчёт успешно произведён!",
    az: "Hesablama uğurla tamamlandı!",
    en: "Quote calculated successfully!"
  }
};

export interface TransportSlide {
  id: number;
  image: string;
  focus?: string;
  captions: {
    ru: string;
    az: string;
    en: string;
  };
}

export const transportSlides: TransportSlide[] = [
  {
    id: 0,
    image: roadImage,
    focus: "center bottom",
    captions: {
      ru: "Автоперевозки",
      az: "Avtomobil daşımaları",
      en: "Road Freight"
    }
  },
  {
    id: 1,
    image: airImage,
    focus: "center 66%",
    captions: {
      ru: "Авиаперевозки",
      az: "Hava daşımaları",
      en: "Air Freight"
    }
  },
  {
    id: 2,
    image: oceanImage,
    captions: {
      ru: "Морские перевозки",
      az: "Dəniz daşımaları",
      en: "Ocean Freight"
    }
  },
  {
    id: 3,
    image: railImage,
    focus: "right center",
    captions: {
      ru: "Ж/Д перевозки",
      az: "Dəmiryol daşımaları",
      en: "Rail Freight"
    }
  }
];
