import type { Locale } from './i18n';

export type LegalSlug = 'terms' | 'privacy' | 'support';

export interface LegalSection {
  heading: string;
  body: string[];
}

export interface LegalPage {
  title: string;
  description: string;
  intro: string;
  sections: LegalSection[];
}

export const supportEmail = 'mhmd@rafaah.ai';

export const legalUi: Record<
  Locale,
  {
    kicker: string;
    updated: string;
    back: string;
    emailCta: string;
    emailSubject: string;
    nav: Record<LegalSlug, string>;
  }
> = {
  en: {
    kicker: 'mhmd7sn on ChatGPT',
    updated: 'Last updated: 12 December 2026',
    back: 'Back to home',
    emailCta: 'Email support',
    emailSubject: 'mhmd7sn on ChatGPT: support request',
    nav: { terms: 'Terms', privacy: 'Privacy', support: 'Support' },
  },
  ar: {
    kicker: 'mhmd7sn على ChatGPT',
    updated: 'آخر تحديث: 12 ديسمبر 2026',
    back: 'العودة إلى الرئيسية',
    emailCta: 'راسل الدعم',
    emailSubject: 'mhmd7sn على ChatGPT: طلب دعم',
    nav: { terms: 'الشروط', privacy: 'الخصوصية', support: 'الدعم' },
  },
};

export const legal: Record<Locale, Record<LegalSlug, LegalPage>> = {
  en: {
    terms: {
      title: 'Terms of Use — mhmd7sn on ChatGPT',
      description: 'Terms of use for mhmd7sn, the financial-education assistant by Mohammad Hassan on ChatGPT.',
      intro:
        'These terms govern your use of mhmd7sn, the knowledge assistant by Mohammad Hassan available on ChatGPT. By using it, you agree to these terms and to the terms of OpenAI, which runs ChatGPT.',
      sections: [
        {
          heading: '1. What mhmd7sn is',
          body: [
            'mhmd7sn provides educational content and tools for thinking through personal finance, wealth management, investing, and financial markets. It is a knowledge assistant, not a trading app. It does not execute trades, hold assets, or manage investments.',
          ],
        },
        {
          heading: '2. Information, not advice or a guarantee',
          body: [
            'Everything mhmd7sn produces, including figures, calculations, and scenarios, is for information, education, and decision support. It is not a promise of returns, a guarantee of accuracy, or a statement that any investment suits you. It does not on its own create an adviser–client relationship or an instruction to carry out any transaction.',
            'Prices and data may be incomplete or out of date, and automated output can be wrong. Check the figures, tax rules, laws, and suitability before making financial decisions, and consult a licensed professional when needed. All investments carry risk, and you may lose some or all of your capital.',
          ],
        },
        {
          heading: '3. Using mhmd7sn on ChatGPT',
          body: [
            'Using mhmd7sn requires you to follow OpenAI’s terms and depends on ChatGPT being available to you. Access, messages, and how conversation content is processed are governed by OpenAI’s platform and your account settings.',
            'Using mhmd7sn does not connect any investment account or give anyone automatic access to one. Do not provide false information, and do not assume that automated output has been reviewed by a human adviser.',
          ],
        },
        {
          heading: '4. Your responsibilities',
          body: [
            'You are responsible for the accuracy of anything you choose to enter and for being legally allowed to use the service. Do not share passwords or sensitive payment details in conversations, by email, or through support.',
          ],
        },
        {
          heading: '5. Acceptable use',
          body: [
            'Do not misuse mhmd7sn, attempt to break or disrupt it, get around its safeguards, infringe the rights of others, or use its content for anything unlawful.',
          ],
        },
        {
          heading: '6. Intellectual property',
          body: [
            'The original content, methods, and materials behind mhmd7sn belong to Mohammad Hassan or their respective owners and are protected by applicable law. You may use the assistant for lawful personal or internal purposes, but you may not resell its content or present it as your own work unless expressly permitted.',
          ],
        },
        {
          heading: '7. Availability and changes',
          body: [
            'We aim to keep mhmd7sn reliable, but it may be paused, changed, updated, or limited for operational or regulatory reasons. We may change its content, features, or these terms, and will update the date at the top of this page when we do.',
          ],
        },
        {
          heading: '8. Limitation of liability',
          body: [
            'To the fullest extent permitted by law, mhmd7sn is provided without any guarantee of financial results or uninterrupted access. Nothing here excludes liability that cannot legally be excluded or limits mandatory consumer rights.',
          ],
        },
        {
          heading: '9. Governing law and contact',
          body: [
            'These terms are interpreted under the applicable law, and nothing in them removes consumer protections that cannot be waived. For questions, complaints, or intellectual-property matters, email mhmd@rafaah.ai or use the support page.',
          ],
        },
      ],
    },
    privacy: {
      title: 'Privacy Policy — mhmd7sn on ChatGPT',
      description: 'How information is handled when you use mhmd7sn, the financial-education assistant by Mohammad Hassan on ChatGPT.',
      intro:
        'This policy explains how information is handled when you use mhmd7sn, the knowledge assistant by Mohammad Hassan on ChatGPT, and when you contact support about it.',
      sections: [
        {
          heading: '1. Scope',
          body: [
            'This policy covers the mhmd7sn assistant on ChatGPT and any support messages you send about it. For questions about who is responsible for your data, email mhmd@rafaah.ai.',
          ],
        },
        {
          heading: '2. How mhmd7sn works with ChatGPT',
          body: [
            'mhmd7sn runs inside ChatGPT. Your messages and conversations are processed under the terms, settings, and policies OpenAI applies to your account.',
            'mhmd7sn currently works as a Skills-only package. It has no direct connection to our servers and is not linked to any other account of yours. Using it does not, by itself, send us or let us keep a copy of your conversation. If you choose to email us about a conversation or send an excerpt, we treat what you send as a support request.',
            'Please review OpenAI’s privacy policy and your account settings before sharing financial or personal information in ChatGPT.',
          ],
        },
        {
          heading: '3. Information we may receive',
          body: [
            'We only receive what you choose to send us, for example your name, email address, the details of your request, and any files or conversation excerpts you attach. Do not include passwords, card numbers, bank details, or identity documents in support messages.',
          ],
        },
        {
          heading: '4. How we use it',
          body: [
            'We use it to respond to your request, operate and improve mhmd7sn where there is a proper basis to do so, protect against misuse, and meet legal obligations. We do not sell your personal information.',
          ],
        },
        {
          heading: '5. Other services',
          body: [
            'We use email and hosting providers to receive and answer support requests, and share data with them only as far as needed. ChatGPT and other third-party sites are governed by their own policies.',
          ],
        },
        {
          heading: '6. Retention and security',
          body: [
            'We keep support correspondence only as long as needed for its purpose or as the law requires. We use reasonable organizational and technical measures to protect it, but no electronic transmission is completely secure.',
          ],
        },
        {
          heading: '7. Your rights',
          body: [
            'Depending on the law that applies to you, you may have the right to access, correct, or delete your information, or to object to certain uses of it. Email mhmd@rafaah.ai with your request; we may need to verify your identity first. To manage or delete your ChatGPT conversations, use your OpenAI account settings directly.',
          ],
        },
        {
          heading: '8. Younger users',
          body: [
            'mhmd7sn is not aimed at children. Minors should use it only as ChatGPT’s terms allow and with a parent or guardian’s consent where required.',
          ],
        },
        {
          heading: '9. Changes and contact',
          body: [
            'We may update this policy when the service or legal requirements change, and will show the date of the latest update at the top of this page. For any privacy question or request, email mhmd@rafaah.ai or use the support page.',
          ],
        },
      ],
    },
    support: {
      title: 'Support — mhmd7sn on ChatGPT',
      description: 'Get help with mhmd7sn, the financial-education assistant by Mohammad Hassan on ChatGPT.',
      intro: 'Need help with mhmd7sn on ChatGPT? Email mhmd@rafaah.ai and we will get back to you.',
      sections: [
        {
          heading: 'To help us solve it faster',
          body: [
            'Tell us what you were trying to do, a short description of the problem, any message you saw, and your device or browser. You can attach a screenshot after removing any personal information.',
          ],
        },
        {
          heading: 'Keep sensitive data out',
          body: [
            'Never send passwords, card numbers, identity documents, or sensitive financial details by email.',
          ],
        },
        {
          heading: 'ChatGPT account and history',
          body: [
            'To manage your ChatGPT account or delete conversation history, use your OpenAI settings directly. We cannot see or change your ChatGPT data.',
          ],
        },
      ],
    },
  },
  ar: {
    terms: {
      title: 'شروط الاستخدام — mhmd7sn على ChatGPT',
      description: 'شروط استخدام mhmd7sn، المساعد المعرفي المالي من محمد حسن على ChatGPT.',
      intro:
        'تنظم هذه الشروط استخدامك لـ mhmd7sn، المساعد المعرفي من محمد حسن المتاح عبر ChatGPT. باستخدامك له، فإنك توافق على هذه الشروط وعلى شروط OpenAI المشغّلة لـ ChatGPT.',
      sections: [
        {
          heading: '1. ما هو mhmd7sn',
          body: [
            'يقدم mhmd7sn محتوى تعليمياً وأدوات تفكير وتخطيط في المالية الشخصية وإدارة الثروة والاستثمار والأسواق المالية. هو مساعد معرفي وليس تطبيق تداول، ولا ينفّذ صفقات أو يحفظ أصولاً أو يدير استثمارات.',
          ],
        },
        {
          heading: '2. معلومات، لا نصيحة ولا ضمان',
          body: [
            'كل ما ينتجه mhmd7sn من أرقام وحسابات وسيناريوهات هو لأغراض المعلومات والتعليم ودعم اتخاذ القرار. لا يمثل وعداً بالعائد أو ضماناً للدقة أو ملاءمة أداة استثمارية لك، ولا يشكل بمفرده علاقة مستشار وعميل أو أمراً لتنفيذ أي معاملة.',
            'قد تكون الأسعار والمعلومات غير مكتملة أو متأخرة، وقد تكون المخرجات الآلية خاطئة. تحقّق من البيانات والضرائب والقوانين والملاءمة قبل اتخاذ قرارات مالية، واستشر مختصاً مرخصاً عند الحاجة. جميع الاستثمارات تنطوي على مخاطر، وقد تخسر جزءاً من رأس المال أو كله.',
          ],
        },
        {
          heading: '3. استخدام mhmd7sn عبر ChatGPT',
          body: [
            'يتطلب استخدام المساعد الالتزام بشروط OpenAI وتوافر ChatGPT لديك. يخضع الوصول والمراسلات ومعالجة محتوى المحادثة لبيئة OpenAI وإعدادات حسابك.',
            'لا يعني استخدام mhmd7sn ربط أي حساب استثماري أو منح أي جهة صلاحية الوصول التلقائي إليه. لا تقدم معلومات خاطئة، ولا تفترض أن المخرجات الآلية راجعها مستشار بشري.',
          ],
        },
        {
          heading: '4. مسؤوليتك',
          body: [
            'أنت مسؤول عن دقة البيانات التي تختار إدخالها وعن أهليتك القانونية لاستخدام الخدمة. لا تشارك كلمات مرور أو بيانات دفع حساسة في المحادثات أو عبر البريد أو الدعم.',
          ],
        },
        {
          heading: '5. الاستخدام المقبول',
          body: [
            'لا يجوز إساءة استخدام mhmd7sn، أو محاولة اختراقه أو تعطيله، أو التحايل على أنظمة الحماية، أو انتهاك حقوق الآخرين، أو استخدام محتواه في أعمال مخالفة للقانون.',
          ],
        },
        {
          heading: '6. حقوق الملكية الفكرية',
          body: [
            'المحتوى الأصلي والمنهجيات والمواد التي يقوم عليها mhmd7sn مملوكة لمحمد حسن أو لأصحاب حقوقها، ومحمية وفق القوانين المعمول بها. يجوز لك استخدام المساعد للأغراض الشخصية أو الداخلية المشروعة، دون إعادة بيع محتواه أو تقديمه على أنه من تأليفك، ما لم يُصرَّح بذلك صراحة.',
          ],
        },
        {
          heading: '7. التوفر والتغييرات',
          body: [
            'نسعى إلى توفير خدمة موثوقة، لكن قد يحدث توقف أو تغيير أو تحديث أو تقييد لأسباب تشغيلية أو تنظيمية. قد نعدّل المحتوى أو الوظائف أو هذه الشروط، وسنحدّث التاريخ أعلى الصفحة عند ذلك.',
          ],
        },
        {
          heading: '8. حدود المسؤولية',
          body: [
            'إلى أقصى حد يسمح به القانون، يُقدَّم mhmd7sn دون ضمان نتائج مالية أو استمرار وصول بلا انقطاع. لا نستبعد أي مسؤولية لا يجوز قانوناً استبعادها، ولا نحد من الحقوق الإلزامية الممنوحة للمستهلكين.',
          ],
        },
        {
          heading: '9. القانون والتواصل',
          body: [
            'تُفسَّر هذه الشروط وفق القانون الواجب التطبيق، ولا يُقصد بها حرمان المستهلك من حماية لا يجوز التنازل عنها. للاستفسارات أو الشكاوى أو مسائل الملكية الفكرية، راسل mhmd@rafaah.ai أو استخدم صفحة الدعم.',
          ],
        },
      ],
    },
    privacy: {
      title: 'سياسة الخصوصية — mhmd7sn على ChatGPT',
      description: 'كيف نتعامل مع المعلومات عند استخدام mhmd7sn، المساعد المعرفي المالي من محمد حسن على ChatGPT.',
      intro:
        'توضح هذه السياسة كيفية التعامل مع المعلومات عند استخدام mhmd7sn، المساعد المعرفي من محمد حسن على ChatGPT، وعند التواصل مع الدعم بشأنه.',
      sections: [
        {
          heading: '1. نطاق السياسة',
          body: [
            'تشمل هذه السياسة المساعد mhmd7sn على ChatGPT، ومراسلات الدعم التي ترسلها بشأنه. للاستفسار عن الجهة المسؤولة عن بياناتك، راسل mhmd@rafaah.ai.',
          ],
        },
        {
          heading: '2. كيف يعمل mhmd7sn مع ChatGPT',
          body: [
            'يعمل mhmd7sn داخل ChatGPT، وتتم معالجة رسائلك ومحادثاتك وفق شروط وإعدادات وسياسات OpenAI السارية على حسابك.',
            'يعمل mhmd7sn حالياً كحزمة Skills-only دون اتصال مباشر بخوادمنا ودون ربط بأي حساب آخر لك. لذلك لا يعني استخدامه وحده أننا نتلقى أو نحتفظ بنسخة من محادثتك. إذا اخترت مراسلتنا بشأن محادثة أو إرسال مقتطف منها، فسنتعامل مع ما ترسله بوصفه طلب دعم.',
            'نوصيك بمراجعة سياسة خصوصية OpenAI وإعدادات حسابك قبل مشاركة بيانات مالية أو شخصية داخل ChatGPT.',
          ],
        },
        {
          heading: '3. البيانات التي قد نتلقاها',
          body: [
            'لا نتلقى إلا ما تختار إرساله إلينا، مثل اسمك وبريدك الإلكتروني وتفاصيل طلبك وأي ملفات أو مقتطفات من المحادثة ترفقها. لا تضمّن كلمات مرور أو أرقام بطاقات أو تفاصيل بنكية أو وثائق تعريف في رسائل الدعم.',
          ],
        },
        {
          heading: '4. لماذا نستخدمها',
          body: [
            'للرد على طلبك، وتشغيل mhmd7sn وتحسينه عند وجود أساس مناسب، والحماية من الإساءة، والامتثال للالتزامات القانونية. لا نبيع بياناتك الشخصية.',
          ],
        },
        {
          heading: '5. الجهات الأخرى',
          body: [
            'نستعين بمزودي بريد واستضافة لاستقبال طلبات الدعم والرد عليها، ولا نشاركهم البيانات إلا بالقدر اللازم. تخضع ChatGPT ومواقع الأطراف الثالثة لسياساتها الخاصة.',
          ],
        },
        {
          heading: '6. الاحتفاظ والحماية',
          body: [
            'نحتفظ بمراسلات الدعم فقط للمدة اللازمة لغرضها أو لما يتطلبه القانون. نستخدم تدابير تنظيمية وتقنية معقولة لحمايتها، لكن لا يمكن ضمان أمن أي إرسال إلكتروني بصورة مطلقة.',
          ],
        },
        {
          heading: '7. حقوقك',
          body: [
            'بحسب القانون المطبق عليك، قد يحق لك طلب الوصول إلى معلوماتك أو تصحيحها أو حذفها أو الاعتراض على بعض أوجه استخدامها. أرسل طلبك إلى mhmd@rafaah.ai، وقد نحتاج إلى التحقق من هويتك أولاً. لإدارة محادثات ChatGPT أو حذفها، استخدم إعدادات حساب OpenAI مباشرة.',
          ],
        },
        {
          heading: '8. المستخدمون الأصغر سناً',
          body: [
            'لا يُوجَّه mhmd7sn إلى الأطفال. ينبغي للقاصر استخدامه فقط وفق شروط ChatGPT وبموافقة ولي أمره عند الاقتضاء.',
          ],
        },
        {
          heading: '9. التحديثات والتواصل',
          body: [
            'قد نحدّث هذه السياسة عند تغيّر الخدمة أو المتطلبات القانونية، وسنعرض تاريخ آخر تحديث أعلى الصفحة. لأي سؤال أو طلب متعلق بالخصوصية، راسل mhmd@rafaah.ai أو استخدم صفحة الدعم.',
          ],
        },
      ],
    },
    support: {
      title: 'الدعم — mhmd7sn على ChatGPT',
      description: 'احصل على المساعدة بشأن mhmd7sn، المساعد المعرفي المالي من محمد حسن على ChatGPT.',
      intro: 'تحتاج مساعدة بشأن mhmd7sn على ChatGPT؟ راسلنا على mhmd@rafaah.ai وسنعود إليك.',
      sections: [
        {
          heading: 'لتسريع حل المشكلة',
          body: [
            'اذكر ما كنت تحاول فعله، ووصفاً مختصراً للمشكلة، والرسالة الظاهرة إن وجدت، ونوع الجهاز أو المتصفح. يمكنك إرفاق لقطة شاشة بعد إزالة المعلومات الشخصية.',
          ],
        },
        {
          heading: 'لا ترسل بيانات حساسة',
          body: ['لا ترسل كلمات مرور أو أرقام بطاقات أو وثائق تعريف أو تفاصيل مالية حساسة عبر البريد الإلكتروني.'],
        },
        {
          heading: 'حساب ChatGPT وسجل المحادثات',
          body: [
            'لإدارة حساب ChatGPT أو حذف سجل المحادثات، استخدم إعدادات OpenAI مباشرة. لا يمكننا رؤية بيانات ChatGPT الخاصة بك أو تغييرها.',
          ],
        },
      ],
    },
  },
};
