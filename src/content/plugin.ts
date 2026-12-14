import type { Locale } from './i18n';

/** Where "Open ChatGPT" goes. Swap in the app's direct ChatGPT link here once there is one. */
export const pluginChatUrl = 'https://chatgpt.com/';

export interface PluginCopy {
  title: string;
  description: string;
  kicker: string;
  heading: string;
  intro: { before: string; link: string; after: string };
  publisher: { before: string; name: string; after: string };
  cta: string;
  ctaHint: string;
  secondary: string;
  chat: {
    label: string;
    name: string;
    you: string;
    ask: string;
    reply: string;
    replyPoints: string[];
    replyNote: string;
    askOther: string;
    askOtherLang: 'en' | 'ar';
  };
  features: {
    title: string;
    plan: { title: string; text: string; rows: { label: string; span: string; width: number }[]; monthly: string };
    risk: { title: string; text: string; capacity: string; willingness: string; fit: string };
    invest: { title: string; text: string; chips: string[] };
    language: { title: string; text: string; pairs: [string, string][] };
  };
  start: {
    title: string;
    text: string;
    promptsLabel: string;
    prompts: string[];
    copied: string;
    steps: { title: string; text: string }[];
  };
  limits: { title: string; lead: string; points: string[] };
  support: { title: string; cta: string; terms: string; privacy: string };
}

export const plugin: Record<Locale, PluginCopy> = {
  en: {
    title: 'mhmd7sn on ChatGPT — Financial education assistant | Mohammad Hassan',
    description:
      'mhmd7sn is an Arabic and English financial education assistant on ChatGPT, built on Mohammad Hassan’s Sustainable Wealth Building Methodology and BRIDGE planning framework.',
    kicker: '@mhmd7sn on ChatGPT',
    heading: 'Think more clearly about your financial goals',
    intro: {
      before:
        'mhmd7sn is an Arabic and English financial education assistant on ChatGPT. It helps you organize financial questions and work through them using Mohammad Hassan’s Sustainable Wealth Building Methodology and ',
      link: 'BRIDGE planning framework',
      after: '.',
    },
    publisher: {
      before: 'Published by ',
      name: 'RAFAAH Capital LTD',
      after:
        ', mhmd7sn is designed to help you connect your goals, financial circumstances, risk profile, and investment questions in one structured conversation.',
    },
    cta: 'Open ChatGPT',
    ctaHint: 'Then type @mhmd7sn in any chat.',
    secondary: 'See what it can do',
    chat: {
      label: 'Example conversation',
      name: 'mhmd7sn',
      you: 'You',
      ask: '@mhmd7sn Help me start a BRIDGE financial plan.',
      reply: 'Happy to. We’ll go step by step, starting with B, your Baseline. To see where you stand, I need three things:',
      replyPoints: ['Your monthly income', 'Your fixed commitments and debts', 'Your savings and assets'],
      replyNote: 'Share what you’re comfortable with. I’ll ask if something important is missing.',
      askOther: 'كم من المخاطرة يناسبني؟',
      askOtherLang: 'ar',
    },
    features: {
      title: 'What you can do with mhmd7sn',
      plan: {
        title: 'Build a more complete financial plan',
        text: 'Work through your financial picture and priorities step by step. mhmd7sn can help you organize goals with different timelines, consider reserves and obligations, and create a practical monthly contribution schedule based on the information you provide.',
        rows: [
          { label: 'Reserve', span: 'Months', width: 22 },
          { label: 'Mid-term goal', span: 'Years', width: 56 },
          { label: 'Retirement', span: 'Decades', width: 100 },
        ],
        monthly: 'One monthly contribution schedule',
      },
      risk: {
        title: 'Understand your investment risk',
        text: 'Explore financial capacity and willingness to take risk as separate parts of the picture. A structured assessment can help clarify how much investment risk may fit your circumstances and goals.',
        capacity: 'Financial capacity',
        willingness: 'Willingness to take risk',
        fit: 'Risk that may fit you',
      },
      invest: {
        title: 'Examine investment questions',
        text: 'Use the methodology to think through company quality, valuation, portfolio construction, and changes in investment value. You can bring figures, reports, or other information to discuss; mhmd7sn can help organize the analysis and explain its assumptions.',
        chips: ['Company quality', 'Valuation', 'Portfolio construction', 'Changes in value'],
      },
      language: {
        title: 'Learn in Arabic or English',
        text: 'Ask questions in Arabic or English and explore financial concepts in the language that works best for you.',
        pairs: [
          ['Emergency reserve', 'احتياطي الطوارئ'],
          ['Risk profile', 'ملف المخاطر'],
          ['Valuation', 'التقييم'],
        ],
      },
    },
    start: {
      title: 'A structured way to get started',
      text: 'Ask mhmd7sn to help you begin a BRIDGE financial plan, assess your investment risk, compare timelines for several goals, or understand how to evaluate a company after a price decline. You can start with a general educational question or share relevant details for a more tailored discussion.',
      promptsLabel: 'Tap a prompt to copy it, then paste it into ChatGPT',
      prompts: [
        'Help me begin a BRIDGE financial plan',
        'Assess my investment risk',
        'Compare the timelines of my goals',
        'How should I evaluate a company after its price fell?',
      ],
      copied: 'Copied',
      steps: [
        { title: 'Ask', text: 'Start with a general educational question, or share the details that matter to you.' },
        { title: 'Fill the gaps', text: 'mhmd7sn may ask follow-up questions when important information is missing.' },
        {
          title: 'Think it through',
          text: 'It organizes the analysis and explains its assumptions. Its analysis depends on the details and evidence available in the conversation.',
        },
      ],
    },
    limits: {
      title: 'Educational support, with clear limits',
      lead: 'mhmd7sn is an educational and decision-support assistant.',
      points: [
        'It is not a trading app or a substitute for a licensed financial professional.',
        'It does not connect to investment accounts, execute trades, or manage assets.',
        'Its responses can be incomplete or incorrect, and information may be out of date.',
        'Check important figures and current facts, and consider qualified professional advice before making financial, tax, or legal decisions.',
        'Investments involve risk, including the possible loss of capital.',
      ],
    },
    support: {
      title: 'Questions or support?',
      cta: 'Contact mhmd7sn support',
      terms: 'Terms of use',
      privacy: 'Privacy policy',
    },
  },
  ar: {
    title: 'mhmd7sn على ChatGPT — مساعد للتثقيف المالي | محمد حسن',
    description:
      'mhmd7sn مساعد للتثقيف المالي بالعربية والإنجليزية على ChatGPT، مبني على منهجية محمد حسن لبناء الثروة المستدامة وإطار BRIDGE للتخطيط المالي.',
    kicker: '\u2066@mhmd7sn\u2069 على ChatGPT',
    heading: 'فكّر بوضوح أكبر في أهدافك المالية',
    intro: {
      before:
        'mhmd7sn مساعد للتثقيف المالي بالعربية والإنجليزية على ChatGPT. يساعدك على تنظيم أسئلتك المالية والتفكير فيها باستخدام منهجية محمد حسن لبناء الثروة المستدامة و',
      link: 'إطار BRIDGE للتخطيط المالي',
      after: '.',
    },
    publisher: {
      before: 'تنشره ',
      name: 'RAFAAH Capital LTD',
      after: '، وقد صُمّم ليساعدك على ربط أهدافك وظروفك المالية وملف المخاطر لديك وأسئلتك الاستثمارية في محادثة واحدة منظّمة.',
    },
    cta: 'افتح ChatGPT',
    ctaHint: 'ثم اكتب \u2066@mhmd7sn\u2069 في أي محادثة.',
    secondary: 'اكتشف ما يقدّمه',
    chat: {
      label: 'مثال على محادثة',
      name: 'mhmd7sn',
      you: 'أنت',
      ask: '\u2066@mhmd7sn\u2069 ساعدني أبدأ خطة BRIDGE المالية.',
      reply: 'بكل سرور. سنمضي خطوة بخطوة، ونبدأ بحرف B: نقطة البداية. لأعرف أين تقف، أحتاج ثلاثة أمور:',
      replyPoints: ['دخلك الشهري', 'التزاماتك الثابتة وديونك', 'مدخراتك وأصولك'],
      replyNote: 'شارك ما يناسبك، وسأسألك إن نقصت معلومة مهمة.',
      askOther: 'How much risk fits me?',
      askOtherLang: 'en',
    },
    features: {
      title: 'ما يمكنك فعله مع mhmd7sn',
      plan: {
        title: 'ابنِ خطة مالية أكثر اكتمالًا',
        text: 'راجع صورتك المالية وأولوياتك خطوة بخطوة. يساعدك mhmd7sn على تنظيم أهداف بآفاق زمنية مختلفة، ومراعاة الاحتياطي والالتزامات، ووضع جدول مساهمات شهري عملي بناءً على المعلومات التي تشاركها.',
        rows: [
          { label: 'الاحتياطي', span: 'أشهر', width: 22 },
          { label: 'هدف متوسط المدى', span: 'سنوات', width: 56 },
          { label: 'التقاعد', span: 'عقود', width: 100 },
        ],
        monthly: 'جدول مساهمات شهري واحد',
      },
      risk: {
        title: 'افهم مخاطر استثمارك',
        text: 'استكشف قدرتك المالية على تحمّل المخاطر ورغبتك فيها بوصفهما جزأين منفصلين من الصورة. يساعدك التقييم المنظّم على توضيح مقدار المخاطرة الاستثمارية الذي قد يناسب ظروفك وأهدافك.',
        capacity: 'القدرة المالية',
        willingness: 'الرغبة في المخاطرة',
        fit: 'المخاطرة التي قد تناسبك',
      },
      invest: {
        title: 'ادرس أسئلتك الاستثمارية',
        text: 'استخدم المنهجية للتفكير في جودة الشركة، والتقييم، وبناء المحفظة، وتغيّر قيمة الاستثمار. يمكنك إحضار أرقام أو تقارير أو معلومات أخرى للنقاش، ويساعدك mhmd7sn على تنظيم التحليل وشرح افتراضاته.',
        chips: ['جودة الشركة', 'التقييم', 'بناء المحفظة', 'تغيّر القيمة'],
      },
      language: {
        title: 'تعلّم بالعربية أو الإنجليزية',
        text: 'اسأل بالعربية أو الإنجليزية، واستكشف المفاهيم المالية باللغة الأنسب لك.',
        pairs: [
          ['Emergency reserve', 'احتياطي الطوارئ'],
          ['Risk profile', 'ملف المخاطر'],
          ['Valuation', 'التقييم'],
        ],
      },
    },
    start: {
      title: 'طريقة منظّمة للبدء',
      text: 'اطلب من mhmd7sn أن يساعدك على بدء خطة BRIDGE المالية، أو تقييم مخاطر استثمارك، أو مقارنة الآفاق الزمنية لعدة أهداف، أو فهم كيفية تقييم شركة بعد تراجع سعرها. يمكنك البدء بسؤال تثقيفي عام، أو مشاركة التفاصيل المهمة لنقاش أدق يناسب وضعك.',
      promptsLabel: 'اضغط على أي سؤال لنسخه، ثم الصقه في ChatGPT',
      prompts: [
        'ساعدني أبدأ خطة BRIDGE المالية',
        'قيّم مخاطر استثماري',
        'قارن الآفاق الزمنية لأهدافي',
        'كيف أقيّم شركة بعد تراجع سعرها؟',
      ],
      copied: 'تم النسخ',
      steps: [
        { title: 'اسأل', text: 'ابدأ بسؤال تثقيفي عام، أو شارك التفاصيل التي تهمّك.' },
        { title: 'استكمل الصورة', text: 'قد يطرح mhmd7sn أسئلة متابعة عندما تنقص معلومات مهمة.' },
        {
          title: 'فكّر بعمق',
          text: 'ينظّم التحليل ويشرح افتراضاته. ويعتمد تحليله على التفاصيل والأدلة المتاحة في المحادثة.',
        },
      ],
    },
    limits: {
      title: 'دعم تثقيفي، بحدود واضحة',
      lead: 'mhmd7sn مساعد للتثقيف المالي ودعم اتخاذ القرار.',
      points: [
        'ليس تطبيقًا للتداول، ولا بديلًا عن مستشار مالي مرخّص.',
        'لا يتصل بحساباتك الاستثمارية، ولا ينفّذ صفقات، ولا يدير أصولًا.',
        'قد تكون إجاباته ناقصة أو غير صحيحة، وقد تكون المعلومات قديمة.',
        'تحقّق من الأرقام المهمة والحقائق الحالية، وفكّر في استشارة مختص مؤهّل قبل اتخاذ قرارات مالية أو ضريبية أو قانونية.',
        'الاستثمار ينطوي على مخاطر، منها احتمال خسارة رأس المال.',
      ],
    },
    support: {
      title: 'أسئلة أو دعم؟',
      cta: 'تواصل مع دعم mhmd7sn',
      terms: 'شروط الاستخدام',
      privacy: 'سياسة الخصوصية',
    },
  },
};
