export type Locale = 'en' | 'ar';

export interface LogoItem {
  file: string;
  treatment: 'knockout' | 'plate';
  width: number;
  height: number;
  alt: string;
}

export interface SiteCopy {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  htmlLang: 'en' | 'ar';
  ogLocale: string;
  meta: { title: string; description: string; ogAlt: string };
  skip: string;
  newTab: string;
  nav: { topics: string; onAir: string; rafaah: string; bridge: string; plugin: string; langLabel: string };
  hero: {
    first: string;
    last: string;
    lede: string;
    ctaX: string;
    ctaRafaah: string;
    portraitAlt: string;
  };
  seen: {
    title: string;
    pause: string;
    play: string;
    logos: LogoItem[];
  };
  stats: {
    title: string;
    items: { value: number; decimals: number; suffix: string; label: string; text: string }[];
  };
  topics: {
    title: string;
    cards: { index: string; title: string; text: string }[];
  };
  gallery: {
    title: string;
    shots: { key: 'cnbc' | 'azhari-air' | 'azhari-studio' | 'cnbc-portrait'; caption: string; alt: string }[];
  };
  rafaah: {
    eyebrow: string;
    title: string;
    body: string;
    cta: string;
    logoAlt: string;
  };
  credentials: {
    title: string;
    items: { name: string; detail: string; logo: string; logoAlt: string; width: number; height: number }[];
  };
  footer: { rights: string; x: string; rafaah: string; bridge: string; plugin: string; terms: string; privacy: string; support: string };
}

const xUrl = 'https://x.com/mhmd7sn';
const rafaahUrl = 'https://rafaah.ai';

export const links = { x: xUrl, rafaah: rafaahUrl };

export const copy = {
  en: {
    locale: 'en',
    dir: 'ltr',
    htmlLang: 'en',
    ogLocale: 'en_US',
    meta: {
      title: 'Mohammad Hassan — Wealth Management | Financial Markets | Founder of RAFAAH.ai',
      description:
        'Mohammad Hassan: wealth management, financial markets, and founder of RAFAAH.ai. On air across Al Jazeera, Al Arabiya, CNBC Arabia, Azhari TV, and Extra News.',
      ogAlt: 'Mohammad Hassan — Wealth Management | Financial Markets | Founder of RAFAAH.ai',
    },
    skip: 'Skip to content',
    newTab: 'opens in a new tab',
    nav: {
      topics: 'Topics',
      onAir: 'On air',
      rafaah: 'RAFAAH',
      bridge: 'BRIDGE',
      plugin: 'Plugin',
      langLabel: 'العربية',
    },
    hero: {
      first: 'Mohammad',
      last: 'Hassan',
      lede: 'Wealth Management | Financial Markets | Founder of RAFAAH.ai',
      ctaX: 'Follow on X',
      ctaRafaah: 'RAFAAH.ai',
      portraitAlt: 'Mohammad Hassan in a dark suit, white shirt, and blue patterned tie',
    },
    seen: {
      title: 'As seen on',
      pause: 'Pause',
      play: 'Play',
      logos: [
        { file: 'aljazeera.svg', treatment: 'knockout', width: 477, height: 161, alt: 'Al Jazeera' },
        { file: 'alarabiya.svg', treatment: 'knockout', width: 151, height: 100, alt: 'Al Arabiya' },
        { file: 'cnbc-arabia.svg', treatment: 'knockout', width: 632, height: 332, alt: 'CNBC Arabia' },
        { file: 'azhari.png', treatment: 'plate', width: 245, height: 246, alt: 'Azhari TV' },
        { file: 'extra-news.png', treatment: 'plate', width: 320, height: 320, alt: 'Extra News' },
      ],
    },
    stats: {
      title: 'Numbers tell the story',
      items: [
        { value: 0.3, decimals: 1, suffix: 'M+', label: 'Social presence across all channels', text: '0.3M+' },
        { value: 25, decimals: 0, suffix: 'M+', label: 'AED in assets under management', text: '25M+' },
        { value: 5, decimals: 0, suffix: '', label: 'TV networks', text: '5' },
      ],
    },
    topics: {
      title: 'What I talk about',
      cards: [
        { index: '01', title: 'Personal Finance', text: 'Everyday money choices, shaped into a plan you can live with.' },
        { index: '02', title: 'Wealth Management', text: 'Everything you own, seen as one picture instead of scattered accounts.' },
        { index: '03', title: 'Investing', text: 'Clear principles for putting money to work, without the noise.' },
        { index: '04', title: 'Financial Markets', text: 'What is moving, why it matters, and how to read it.' },
      ],
    },
    gallery: {
      title: 'On air',
      shots: [
        {
          key: 'cnbc',
          caption: 'CNBC Arabia',
          alt: 'Mohammad Hassan on air on CNBC Arabia',
        },
        {
          key: 'azhari-air',
          caption: 'Azhari TV',
          alt: 'Mohammad Hassan speaking on Azhari TV',
        },
        {
          key: 'azhari-studio',
          caption: 'Azhari TV studio',
          alt: 'Mohammad Hassan with the host in the Azhari TV studio',
        },
        {
          key: 'cnbc-portrait',
          caption: 'CNBC Arabia',
          alt: 'Mohammad Hassan standing with arms crossed beside the CNBC Arabia logo',
        },
      ],
    },
    rafaah: {
      eyebrow: 'What I am building',
      title: 'One picture of what you own.',
      body: 'RAFAAH.ai is the wealth-tracking app Mohammad is building. It brings stocks, cryptocurrency, real estate, precious metals, and cash into one view, in Arabic and English.',
      cta: 'Visit RAFAAH.ai',
      logoAlt: 'RAFAAH.ai',
    },
    credentials: {
      title: 'Credentials',
      items: [
        {
          name: 'Université de Genève',
          detail: 'Certificate · University of Geneva',
          logo: 'unige.svg',
          logoAlt: 'University of Geneva',
          width: 250,
          height: 72,
        },
        {
          name: 'Corporate Finance Institute',
          detail: 'Certificate',
          logo: 'cfi.png',
          logoAlt: 'Corporate Finance Institute',
          width: 1000,
          height: 351,
        },
      ],
    },
    footer: {
      rights: '© 2026 Mohammad Hassan',
      x: 'Follow on X',
      rafaah: 'RAFAAH.ai',
      bridge: 'BRIDGE',
      plugin: 'ChatGPT plugin',
      terms: 'Terms',
      privacy: 'Privacy',
      support: 'Support',
    },
  },
  ar: {
    locale: 'ar',
    dir: 'rtl',
    htmlLang: 'ar',
    ogLocale: 'ar_AR',
    meta: {
      title: 'محمد حسن — إدارة الثروات | الأسواق المالية | مؤسس رفاهـ',
      description:
        'محمد حسن: إدارة الثروات والأسواق المالية، ومؤسس تطبيق رفاهـ لتتبع الثروة. ظهر على الجزيرة والعربية وCNBC عربية وقناة أزهري وإكسترا نيوز.',
      ogAlt: 'محمد حسن — إدارة الثروات | الأسواق المالية | مؤسس رفاهـ',
    },
    skip: 'تخطَّ إلى المحتوى',
    newTab: 'يُفتح في نافذة جديدة',
    nav: {
      topics: 'المحاور',
      onAir: 'على الهواء',
      rafaah: 'رفاه',
      bridge: 'BRIDGE',
      plugin: 'الإضافة',
      langLabel: 'English',
    },
    hero: {
      first: 'محمد',
      last: 'حسن',
      lede: 'إدارة الثروات | الأسواق المالية | مؤسس رفاهـ',
      ctaX: 'تابعني على X',
      ctaRafaah: 'رفاهـ',
      portraitAlt: 'محمد حسن ببدلة داكنة وقميص أبيض وربطة عنق زرقاء منقوشة',
    },
    seen: {
      title: 'ظهرت على',
      pause: 'إيقاف',
      play: 'تشغيل',
      logos: [
        { file: 'aljazeera.svg', treatment: 'knockout', width: 477, height: 161, alt: 'الجزيرة' },
        { file: 'alarabiya.svg', treatment: 'knockout', width: 151, height: 100, alt: 'العربية' },
        { file: 'cnbc-arabia.svg', treatment: 'knockout', width: 632, height: 332, alt: 'CNBC عربية' },
        { file: 'azhari.png', treatment: 'plate', width: 245, height: 246, alt: 'قناة أزهري' },
        { file: 'extra-news.png', treatment: 'plate', width: 320, height: 320, alt: 'إكسترا نيوز' },
      ],
    },
    stats: {
      title: 'الأرقام تروي القصة',
      items: [
        { value: 0.3, decimals: 1, suffix: 'M+', label: 'حضور عبر المنصات', text: '0.3M+' },
        { value: 25, decimals: 0, suffix: 'M+', label: 'درهم إماراتي أصول تحت الإدارة', text: '25M+' },
        { value: 5, decimals: 0, suffix: '', label: 'شبكات تلفزيونية', text: '5' },
      ],
    },
    topics: {
      title: 'ما أتحدث عنه',
      cards: [
        { index: '01', title: 'المالية الشخصية', text: 'قرارات المال اليومية، مرتّبة في خطة يمكن العيش بها.' },
        { index: '02', title: 'إدارة الثروة', text: 'ما تملكه كله في صورة واحدة، لا حسابات متفرقة.' },
        { index: '03', title: 'الاستثمار', text: 'مبادئ واضحة لتوظيف المال، بعيدًا عن الضجيج.' },
        { index: '04', title: 'الأسواق المالية', text: 'ماذا يتحرك، ولماذا يهم، وكيف تُقرأ الصورة.' },
      ],
    },
    gallery: {
      title: 'على الهواء',
      shots: [
        { key: 'cnbc', caption: 'CNBC عربية', alt: 'محمد حسن على الهواء في CNBC عربية' },
        { key: 'azhari-air', caption: 'قناة أزهري', alt: 'محمد حسن يتحدث على قناة أزهري' },
        { key: 'azhari-studio', caption: 'استوديو قناة أزهري', alt: 'محمد حسن مع مقدمة البرنامج في استوديو قناة أزهري' },
        { key: 'cnbc-portrait', caption: 'CNBC عربية', alt: 'محمد حسن واقف بجانب شعار CNBC عربية، وذراعاه متقاطعتان' },
      ],
    },
    rafaah: {
      eyebrow: 'ما أبنيه',
      title: 'كل ثروتك. رؤية واحدة.',
      body: 'رفاهـ تطبيق لتتبع الثروة يبنيه محمد حسن. يجمع الأسهم والعملات الرقمية والعقارات والمعادن الثمينة والنقد في رؤية واحدة، بالعربية والإنجليزية.',
      cta: 'زيارة رفاهـ',
      logoAlt: 'شعار رفاهـ',
    },
    credentials: {
      title: 'الشهادات',
      items: [
        {
          name: 'جامعة جنيف',
          detail: 'شهادة · Université de Genève',
          logo: 'unige.svg',
          logoAlt: 'جامعة جنيف',
          width: 250,
          height: 72,
        },
        {
          name: 'معهد التمويل المؤسسي',
          detail: 'شهادة · CFI',
          logo: 'cfi.png',
          logoAlt: 'معهد التمويل المؤسسي',
          width: 1000,
          height: 351,
        },
      ],
    },
    footer: {
      rights: '© 2026 محمد حسن',
      x: 'تابعني على X',
      rafaah: 'رفاهـ',
      bridge: 'BRIDGE',
      plugin: 'إضافة ChatGPT',
      terms: 'الشروط',
      privacy: 'الخصوصية',
      support: 'الدعم',
    },
  },
} satisfies Record<Locale, SiteCopy>;
