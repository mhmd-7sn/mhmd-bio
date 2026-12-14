import type { Locale } from './i18n';

export interface BridgeStep {
  letter: string;
  name: string;
  tagline: string;
  text: string;
  points: string[];
  /** Optional colour swatches shown beside the points (Generate Portfolio). */
  swatches?: string[];
}

export interface BridgeCopy {
  title: string;
  description: string;
  kicker: string;
  lede: string;
  scroll: string;
  stepOf: (n: number) => string;
  hudLabel: string;
  ends: { anxiety: string; freedom: string };
  steps: BridgeStep[];
  outro: {
    kicker: string;
    title: string;
    text: string;
    offerTitle: string;
    offerText: string;
    code: string;
    copy: string;
    copied: string;
    cta: string;
    replay: string;
  };
}

export const bridgeAppUrl = 'https://app.rafaah.ai';

/** Asset colours, matched to the orbs in the 3D scene. */
const assetSwatches = ['#9be7c4', '#ece6d8', '#6fa8ff', '#d8a649'];

export const bridge: Record<Locale, BridgeCopy> = {
  en: {
    title: 'The BRIDGE — Six steps to sustainable wealth | Mohammad Hassan',
    description:
      'The BRIDGE: Mohammad Hassan’s six-step method for building sustainable wealth. Baseline, Reserve, Identify Risk, Define Goals, Generate Portfolio, Execute Cash Flow.',
    kicker: 'From the book · How to Build Sustainable Wealth',
    lede: 'Six steps, in order, that take you from financial anxiety to financial freedom. Like any real bridge, it can’t stand without its foundation, and you can’t build the fifth pillar before the first.',
    scroll: 'Scroll to build the bridge',
    stepOf: (n) => `Step ${n} of 6`,
    hudLabel: 'BRIDGE steps',
    ends: { anxiety: 'Financial anxiety', freedom: 'Financial freedom' },
    steps: [
      {
        letter: 'B',
        name: 'Baseline',
        tagline: 'Know where you stand before you start.',
        text: 'A full financial check-up before any decision, like a doctor who runs tests before writing a prescription.',
        points: ['All your income, as one monthly number', 'Every commitment and debt, written down', 'Your assets and your savings rate'],
      },
      {
        letter: 'R',
        name: 'Reserve',
        tagline: 'The shield before the sword.',
        text: 'An emergency fund kept apart from your spending and your investments, so a crisis never forces you to sell at the worst time.',
        points: [
          '3 to 6+ months of essential expenses',
          'More months if your income varies or you support a family',
          'Cash or savings, not gold or property',
        ],
      },
      {
        letter: 'I',
        name: 'Identify Risk',
        tagline: 'Know what you can bear before you pay for it.',
        text: 'Risk is volatility: the road dips and climbs before it arrives. Measure what your finances and your nerves can really take.',
        points: ['How long until you need the money', 'Your emergency fund and debt-to-income ratio', 'What you would do if your portfolio fell 25% in a month'],
      },
      {
        letter: 'D',
        name: 'Define Goals',
        tagline: 'A goal you can’t measure, you can’t reach.',
        text: '“Rich” is not a number and “soon” is not a date. Every goal gets an amount, a deadline and a monthly figure.',
        points: ['An exact amount', 'A specific date', 'Realistic for what you can save each month'],
      },
      {
        letter: 'G',
        name: 'Generate Portfolio',
        tagline: 'Where all the pieces come together.',
        text: 'Real wealth doesn’t live in one asset. Spread it across assets that react differently, matched to your goal and your risk.',
        points: ['Cash', 'Real estate', 'Stocks', 'Gold'],
        swatches: assetSwatches,
      },
      {
        letter: 'E',
        name: 'Execute Cash Flow',
        tagline: 'When the plan becomes a monthly habit.',
        text: 'A plan on paper is not a plan in motion. Pay yourself first, automatically, on the first day of every month.',
        points: [
          'Emergency fund first, then fixed commitments, then investing',
          'Exact amounts, not percentages',
          'In a hard month, invest less, never zero',
        ],
      },
    ],
    outro: {
      kicker: 'The bridge is complete',
      title: 'Small, right decisions. Every month.',
      text: 'Wealth isn’t built by big, rare decisions. It’s built by small, right ones, repeated every month, quietly, without stopping.',
      offerTitle: 'See everything you own in one view',
      offerText: 'RAFAAH.ai brings your stocks, crypto, real estate, gold and cash together. Readers of the book get 15% off with the code:',
      code: 'BRIDGE',
      copy: 'Copy code',
      copied: 'Copied',
      cta: 'Start with RAFAAH.ai',
      replay: 'Build it again',
    },
  },
  ar: {
    title: 'The BRIDGE — ست خطوات لبناء ثروة مستدامة | محمد حسن',
    description:
      'The BRIDGE: منهجية محمد حسن في ست خطوات لبناء ثروة مستدامة. الفحص المالي، صندوق الطوارئ، تقييم المخاطر، تحديد الأهداف، بناء المحفظة، والتدفق النقدي.',
    kicker: 'من كتاب · كيف تبني ثروة مستدامة',
    lede: 'ست مراحل متسلسلة، تعبر بك من القلق المالي إلى الحرية المالية. وكأي جسر حقيقي، لا يصمد بغير أساس، ولا يمكنك أن تبني العمود الخامس قبل الأول.',
    scroll: 'مرّر لتبني الجسر',
    stepOf: (n) => `الخطوة ${n} من 6`,
    hudLabel: 'خطوات BRIDGE',
    ends: { anxiety: 'القلق المالي', freedom: 'الحرية المالية' },
    steps: [
      {
        letter: 'B',
        name: 'Baseline',
        tagline: 'اعرف وضعك قبل أن تبدأ.',
        text: 'فحص مالي شامل يريك وضعك الحقيقي قبل أي قرار، كالطبيب الذي يطلب التحاليل قبل أن يكتب الدواء.',
        points: ['كل مصادر دخلك في رقم شهري واحد', 'كل التزاماتك وديونك على الورق', 'أصولك ومعدل ادخارك'],
      },
      {
        letter: 'R',
        name: 'Reserve',
        tagline: 'صندوق الطوارئ: الدرع قبل السيف.',
        text: 'مبلغ منفصل عن حسابك الجاري وعن استثماراتك، حتى لا تضطرك أزمة إلى البيع في أسوأ توقيت.',
        points: ['من ٣ إلى ٦ أشهر أو أكثر من نفقاتك الأساسية', 'أشهر أكثر إن كان دخلك متقلباً أو تعيل أسرة', 'سيولة أو حساب توفير، لا ذهب ولا عقار'],
      },
      {
        letter: 'I',
        name: 'Identify Risk',
        tagline: 'اعرف ما تستطيع تحمّله قبل أن تدفع ثمنه.',
        text: 'المخاطرة هي التذبذب: الطريق يصعد ويهبط قبل أن يصل. قِس ما يتحمّله وضعك المالي وأعصابك فعلاً.',
        points: ['متى ستحتاج هذا المال', 'صندوق الطوارئ ونسبة الديون إلى الدخل', 'ماذا ستفعل لو خسرت محفظتك ٢٥٪ في شهر؟'],
      },
      {
        letter: 'D',
        name: 'Define Goals',
        tagline: 'الهدف الذي لا يُقاس، لا يُحقَّق.',
        text: '«ثري» ليس رقماً، و«قريباً» ليس تاريخاً. لكل هدف مبلغ محدد وموعد محدد ورقم شهري.',
        points: ['مبلغ محدد بدقة', 'تاريخ محدد', 'واقعي بالنسبة لما تستطيع ادخاره كل شهر'],
      },
      {
        letter: 'G',
        name: 'Generate Portfolio',
        tagline: 'حين تتجمّع كل قطع الأحجية.',
        text: 'الثروة الحقيقية لا تسكن في أصل واحد. وزّعها على أصول مختلفة الطبيعة بما يناسب هدفك ومستوى مخاطرتك.',
        points: ['الكاش', 'العقار', 'الأسهم', 'الذهب'],
        swatches: assetSwatches,
      },
      {
        letter: 'E',
        name: 'Execute Cash Flow',
        tagline: 'حين تتحوّل الخطة إلى حركة شهرية.',
        text: 'الخطة على الورق ليست تنفيذاً. ادفع لنفسك أولاً، تلقائياً، في أول يوم من كل شهر.',
        points: ['صندوق الطوارئ أولاً، ثم الالتزامات، ثم الاستثمار', 'مبالغ بالرقم، لا بالنسب', 'في الشهر الصعب خفّض المبلغ، ولا تتوقف'],
      },
    ],
    outro: {
      kicker: 'الجسر اكتمل',
      title: 'قرارات صغيرة صحيحة. كل شهر.',
      text: 'الثروة لا تُبنى بقرارات كبيرة ونادرة. تُبنى بقرارات صغيرة صحيحة تتكرر كل شهر، بصمت، دون توقف.',
      offerTitle: 'كل ما تملكه في رؤية واحدة',
      offerText: 'رفاهـ يجمع أسهمك وعملاتك الرقمية وعقاراتك وذهبك ونقدك في مكان واحد. لقرّاء الكتاب خصم 15% بالكود:',
      code: 'BRIDGE',
      copy: 'انسخ الكود',
      copied: 'تم النسخ',
      cta: 'ابدأ مع رفاهـ',
      replay: 'ابنِه من جديد',
    },
  },
};
