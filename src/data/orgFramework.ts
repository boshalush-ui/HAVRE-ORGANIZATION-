import type { LocalizedText } from '../types';

export type SchoolStage = 'primary' | 'middle' | 'secondary';

export interface OrgProgram {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface PsychologicalTopic {
  id: number;
  title: LocalizedText;
  stages: SchoolStage[];
}

export interface OrgPosition {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
}

export interface SeminarSegment {
  minutes: number;
  label: LocalizedText;
}

export interface RoadmapPhase {
  phase: string;
  title: LocalizedText;
  items: LocalizedText[];
}

export const ORG_PROGRAMS: OrgProgram[] = [
  {
    id: 'seminars',
    title: {
      ku: 'سمینارێن فێرکاری',
      ar: 'الندوات التعليمية',
      en: 'Educational seminars',
    },
    description: {
      ku: 'سمینارێن زانستی و ڕوون بۆ قوتابیان ب زمانەکێ گونجای لگەل ژیێ وان.',
      ar: 'ندوات علمية مبسطة للطلبة بأسلوب مناسب لأعمارهم.',
      en: 'Structured, age-appropriate educational seminars bringing psychology into schools.',
    },
  },
  {
    id: 'sessions',
    title: {
      ku: 'دانیشتنێن هوشیاریا دەروونی',
      ar: 'جلسات التوعية النفسية',
      en: 'Psychological awareness sessions',
    },
    description: {
      ku: 'دانیشتنێن ئاراستەکری ل سەر ئالەنگاریێن دەروونی و جڤاکی یێن ڕۆژانە.',
      ar: 'جلسات توجيهية حول التحديات النفسية والاجتماعية اليومية للطلبة.',
      en: 'Guided awareness sessions focused on everyday emotional and social topics.',
    },
  },
  {
    id: 'workshops',
    title: {
      ku: 'وورکشۆپێن کارلێکەر',
      ar: 'ورش العمل التفاعلية',
      en: 'Interactive workshops',
    },
    description: {
      ku: 'چالاکیێن پراکتیکی بۆ پێشڤەبرنا شیانێن پەیوەندی و سەرەدەریکرنێ دگەل هەستان.',
      ar: 'أنشطة تطبيقية لتنمية مهارات التواصل والتعامل الصحي مع المشاعر.',
      en: 'Hands-on workshops building communication and emotional regulation skills.',
    },
  },
  {
    id: 'campaigns',
    title: {
      ku: 'هەوێن هوشیاریا قوتابخانان',
      ar: 'حملات التوعية المدرسية',
      en: 'School awareness campaigns',
    },
    description: {
      ku: 'هەوێن پلانکری د ناڤ قوتابخانان دا بۆ کێمکرنا شەرمێ ژ پرسیارکرنێ.',
      ar: 'حملات توعوية منظمة داخل المدارس للحد من الوصمة النفسية.',
      en: 'Focused school campaigns reducing stigma and promoting respectful climates.',
    },
  },
  {
    id: 'publications',
    title: {
      ku: 'بڕۆشور و بەلاڤکریێن فێرکاری',
      ar: 'الكتيبات والإصدارات التعليمية',
      en: 'Educational booklets and publications',
    },
    description: {
      ku: 'ڕێبەر و کورتەپەرتۆکێن زانستی یێن سادە ب سێ زمانان.',
      ar: 'أدلة وكتيبات علمية ميسّرة باللغات الثلاث.',
      en: 'Accessible booklets, guides, and student reading materials in three languages.',
    },
  },
  {
    id: 'visits',
    title: {
      ku: 'سەرەدانێن قوتابخانان',
      ar: 'الزيارات المدرسية',
      en: 'School visits',
    },
    description: {
      ku: 'سەرەدانێن ڕێکخستی ب هەماهەنگی دگەل کارگێڕیا قوتابخانان و پاش وەرگرتنا مۆڵەتێ.',
      ar: 'زيارات منسقة بالتعاون مع إدارات المدارس وبعد الحصول على الموافقات اللازمة.',
      en: 'Coordinated visits conducted with school administration approval.',
    },
  },
  {
    id: 'content',
    title: {
      ku: 'ناڤەرۆکێ زانستی یێ فێرکاری',
      ar: 'المحتوى العلمي التربوي',
      en: 'Scientific educational content',
    },
    description: {
      ku: 'گوتار و کەرەستێن پەسەندکری بۆ قوتابی، مامۆستا، و سەمیانان.',
      ar: 'مقالات ومواد تربوية موثقة للطلبة والمعلمين وأولياء الأمور.',
      en: 'Reviewed educational articles and resources for students, teachers, and families.',
    },
  },
  {
    id: 'cooperation',
    title: {
      ku: 'هەماهەنگی دگەل پسپۆڕ و دامەزراوێن پەروەردەیی',
      ar: 'التعاون مع المختصين والمؤسسات التعليمية',
      en: 'Cooperation with specialists and educational institutions',
    },
    description: {
      ku: 'هەڤکاریا پیشەیی دگەل زانکۆ، سەرپەرشتیارێن ئەکادیمی، و قوتابخانان.',
      ar: 'شراكة مهنية تعليمية مع المشرفين الأكاديميين والمختصين والمدارس.',
      en: 'Collaborative education with qualified academic supervisors, psychologists, and schools.',
    },
  },
];

export const PSYCHOLOGICAL_TOPICS: PsychologicalTopic[] = [
  { id: 1, title: { ku: 'ساخلەمیا دەروونی و گرنگیا وێ', ar: 'الصحة النفسية وأهميتها', en: 'Mental health and its importance' }, stages: ['primary', 'middle', 'secondary'] },
  { id: 2, title: { ku: 'توندوتیژیا قوتابخانێ و کارتێکرنا وێ یا دەروونی', ar: 'التنمر المدرسي وآثاره النفسية', en: 'School bullying and its psychological effects' }, stages: ['primary', 'middle', 'secondary'] },
  { id: 3, title: { ku: 'دلەڕاوکێیا ئەزموونان', ar: 'قلق الامتحانات', en: 'Examination anxiety' }, stages: ['middle', 'secondary'] },
  { id: 4, title: { ku: 'باوەری ب خۆبوون و نرخاندنا خودی', ar: 'الثقة بالنفس وتقدير الذات', en: 'Self-confidence and self-esteem' }, stages: ['primary', 'middle', 'secondary'] },
  { id: 5, title: { ku: 'گوهۆڕینێن دەروونی د قۆناغا سنێلەتیێ دا', ar: 'التغيرات النفسية في مرحلة المراهقة', en: 'Psychological changes during adolescence' }, stages: ['middle', 'secondary'] },
  { id: 6, title: { ku: 'ژیریا هەستی', ar: 'الذكاء العاطفي', en: 'Emotional intelligence' }, stages: ['middle', 'secondary'] },
  { id: 7, title: { ku: 'تێگەهشتن و بڕێڤەبرنا هەستان', ar: 'فهم المشاعر وإدارتها', en: 'Understanding and managing emotions' }, stages: ['primary', 'middle', 'secondary'] },
  { id: 8, title: { ku: 'فشارا خواندنێ', ar: 'الضغط الدراسي', en: 'Academic pressure' }, stages: ['middle', 'secondary'] },
  { id: 9, title: { ku: 'ڕێکخستنا دەمی', ar: 'إدارة الوقت', en: 'Time management' }, stages: ['middle', 'secondary'] },
  { id: 10, title: { ku: 'نڤستن و تەرکیزکرن', ar: 'النوم والتركيز', en: 'Sleep and concentration' }, stages: ['primary', 'middle', 'secondary'] },
  { id: 11, title: { ku: 'پەیوەندیێن جڤاکی', ar: 'العلاقات الاجتماعية', en: 'Social relationships' }, stages: ['primary', 'middle', 'secondary'] },
  { id: 12, title: { ku: 'نەنگیا دەروونی و شەرما ژ پرسیارکرنێ', ar: 'الوصمة النفسية', en: 'Psychological stigma' }, stages: ['secondary'] },
  { id: 13, title: { ku: 'شیانێن پەیوەندیێ', ar: 'مهارات التواصل', en: 'Communication skills' }, stages: ['primary', 'middle', 'secondary'] },
  { id: 14, title: { ku: 'ئارامی و پاراستنا دەروونی', ar: 'الأمان النفسي', en: 'Psychological safety' }, stages: ['primary', 'middle', 'secondary'] },
  { id: 15, title: { ku: 'داخوازکرنا پشتەڤانیێ ب شێوەیەکێ بەرپرسانە', ar: 'طلب المساعدة بمسؤولية', en: 'Responsible help-seeking' }, stages: ['middle', 'secondary'] },
];

export const STAGE_LABELS: Record<SchoolStage | 'all', LocalizedText> = {
  all: { ku: 'هەمی قۆناغ', ar: 'جميع المراحل', en: 'All stages' },
  primary: { ku: 'سەرەتایی', ar: 'الابتدائية', en: 'Primary' },
  middle: { ku: 'ناڤنجی / بنەڕەتی', ar: 'المتوسطة / الأساسية', en: 'Middle' },
  secondary: { ku: 'ئامادەیی', ar: 'الثانوية / الإعدادية', en: 'Secondary' },
};

export const ORG_STRUCTURE_POSITIONS: OrgPosition[] = [
  {
    id: 'leader',
    title: { ku: 'سەرۆکێ ڕێکخراوێ', ar: 'قائد / رئيس المنظمة', en: 'Organization Leader' },
    description: {
      ku: 'سەرپەرشتیا ئاراستەیا گشتی یا ڕێکخراوێ و پەیوەندیێن فەرمی.',
      ar: 'الإشراف على التوجه العام للمنظمة وتمثيلها في التنسيق الرسمي.',
      en: 'Guides overall organizational direction and oversees formal coordination.',
    },
  },
  {
    id: 'deputy',
    title: { ku: 'جێگرێ سەرۆکی', ar: 'نائب القائد / الرئيس', en: 'Deputy Leader' },
    description: {
      ku: 'پشتەڤانیا سەرۆکی و چاڤدێریا بڕێڤەچوونا چالاکیێن ڕۆژانە.',
      ar: 'مساندة القيادة ومتابعة تنفيذ أنشطة المنظمة اليومية.',
      en: 'Supports leadership and coordinates day-to-day operational continuity.',
    },
  },
  {
    id: 'scientific',
    title: { ku: 'هەماهەنگیکارێ ناڤەرۆکێ زانستی', ar: 'منسق المحتوى العلمي', en: 'Scientific Content Coordinator' },
    description: {
      ku: 'ئامادەکرن و پێداچوونا زانستی یا کەرەستە و گوتارێن فێرکاری.',
      ar: 'إعداد ومراجعة المواد العلمية والكتيبات بالتعاون مع المشرفين.',
      en: 'Prepares and coordinates review of accurate educational materials.',
    },
  },
  {
    id: 'training',
    title: { ku: 'هەماهەنگیکارێ پێشکێشکرن و ڕاهێنانێ', ar: 'منسق التقديم والتدريب', en: 'Presentation and Training Coordinator' },
    description: {
      ku: 'ئامادەکرنا پێشکێشکاران و باشترکرنا شێوازێن سمینار و وورکشۆپان.',
      ar: 'تأهيل المقدمين وتنظيم أساليب العرض والتفاعل في الورش والندوات.',
      en: 'Coordinates presenter readiness and interactive workshop delivery.',
    },
  },
  {
    id: 'school_coord',
    title: { ku: 'بەرپرسێ هەماهەنگیا قوتابخانان', ar: 'مسؤول التنسيق المدرسي', en: 'School Coordination Officer' },
    description: {
      ku: 'پەیوەندی دگەل کارگێڕیا قوتابخانان و ڕێکخستنا دەم و مۆڵەتان.',
      ar: 'التواصل مع إدارات المدارس وتنظيم المواعيد والموافقات المطلوبة.',
      en: 'Liaises with school administrations to schedule and confirm activities.',
    },
  },
  {
    id: 'documentation',
    title: { ku: 'بەرپرسێ ڕێکخستن و بەلگەنامەکرنێ', ar: 'مسؤول التنظيم والتوثيق', en: 'Organization and Documentation Officer' },
    description: {
      ku: 'پاراستنا تۆمارێن فەرمی، ڕاپۆرتان، و هەڵسەنگاندنا چالاکیان.',
      ar: 'تنظيم السجلات وإعداد تقارير الأنشطة وتوثيق المخرجات المعتمدة.',
      en: 'Maintains official records, activity reports, and outcome evaluations.',
    },
  },
];

export const SCHOOL_ACTIVITY_PROCEDURES: LocalizedText[] = [
  { ku: 'پەیوەندیکرن ب قوتابخانێ.', ar: 'التواصل مع المدرسة.', en: 'Contacting the school.' },
  { ku: 'هەماهەنگی دگەل کارگێڕیا قوتابخانێ.', ar: 'التنسيق مع إدارة المدرسة.', en: 'Coordinating with the school administration.' },
  { ku: 'دیارکرنا چالاکیێ و ئارمانجێن وێ.', ar: 'تحديد النشاط وأهدافه.', en: 'Defining the activity and its objectives.' },
  { ku: 'وەرگرتنا مۆڵەتێن پێدڤی.', ar: 'الحصول على الموافقات المطلوبة.', en: 'Obtaining required permissions.' },
  { ku: 'ئامادەکرن و پێداچوونا ناڤەرۆکێ فێرکاری.', ar: 'إعداد ومراجعة المحتوى التعليمي.', en: 'Preparing and reviewing educational content.' },
  { ku: 'دابەشکرنا بەرپرسیارەتیان.', ar: 'توزيع المسؤوليات.', en: 'Assigning responsibilities.' },
  { ku: 'ئەنجامدانا چالاکییا پەسەندکری.', ar: 'تنفيذ النشاط المعتمد.', en: 'Conducting the approved activity.' },
  { ku: 'کۆمکرنا بۆچوونێن گشتی.', ar: 'جمع التغذية الراجعة العامة.', en: 'Collecting general feedback.' },
  { ku: 'ئامادەکرنا ڕاپۆرتا چالاکیێ.', ar: 'إعداد تقرير النشاط.', en: 'Preparing an activity report.' },
  { ku: 'هەڵسەنگاندنا ئەنجامان.', ar: 'تقييم المخرجات والنتائج.', en: 'Evaluating outcomes.' },
];

export const PROPOSED_SEMINAR_FORMAT: SeminarSegment[] = [
  { minutes: 5, label: { ku: 'پێشەکی و پرسیارا دەستپێکێ', ar: 'مقدمة وسؤال افتتاحي', en: 'Introduction and opening question' } },
  { minutes: 15, label: { ku: 'پێشکێشکرنا فێرکاری یا زانستی', ar: 'عرض تعليمي علمي', en: 'Scientific educational presentation' } },
  { minutes: 10, label: { ku: 'گەنگەشە یان چالاکییا کارلێکەر', ar: 'مناقشة أو نشاط تفاعلي', en: 'Interactive discussion or activity' } },
  { minutes: 5, label: { ku: 'کورتەکرنا پەیامێن سەرەکی', ar: 'ملخص الرسائل الرئيسية', en: 'Summary of key messages' } },
  { minutes: 5, label: { ku: 'پرسیار و کەرەستێن فێرکاری', ar: 'الأسئلة والمواد التعليمية', en: 'Questions and educational materials' } },
];

export const COOPERATION_PARTNERS_LIST: LocalizedText[] = [
  { ku: 'قوتابخانان', ar: 'المدارس', en: 'Schools' },
  { ku: 'زانکۆیان', ar: 'الجامعات', en: 'Universities' },
  { ku: 'پسپۆڕێن ئەکادیمی', ar: 'المختصين الأكاديميين', en: 'Academic specialists' },
  { ku: 'دەروونناسان', ar: 'الأخصائيين النفسيين', en: 'Psychologists' },
  { ku: 'دامەزراوێن پەروەردەیی', ar: 'المؤسسات التعليمية', en: 'Educational institutions' },
  { ku: 'ڕێکخراوێن جڤاکی یێن پەیوەندیدار', ar: 'المنظمات المجتمعية ذات الصلة', en: 'Relevant community organizations' },
];

export const NON_CLINICAL_SERVICES: LocalizedText[] = [
  { ku: 'پشکنین و دەستنیشانکرنا دەروونی', ar: 'التشخيص النفسي', en: 'Psychological diagnosis' },
  { ku: 'چارەسەریا کلینیکی', ar: 'العلاج السريري', en: 'Clinical treatment' },
  { ku: 'خزمەتێن پزیشکیا دەروونی', ar: 'الخدمات النفسية الطبية (الطب النفسي)', en: 'Psychiatric services' },
  { ku: 'ڕاوێژکاریێن کلینیکی', ar: 'الاستشارات السريرية', en: 'Clinical consultations' },
  { ku: 'دەستێوەردانا تەنگاڤیێ', ar: 'التدخل في حالات الطوارئ', en: 'Emergency intervention' },
];

export const ETHICAL_PRINCIPLES: LocalizedText[] = [
  { ku: 'ڕێزگرتن ل نهێنیپارێزی و تایبەتمەندیا قوتابیان.', ar: 'احترام خصوصية الطلبة وسرية بياناتهم.', en: 'Respect student privacy.' },
  { ku: 'خۆپاراستن ژ کۆمکرنا زانیاریێن هەستیار یێن نەپێدڤی.', ar: 'تجنب جمع أي معلومات حساسة غير ضرورية.', en: 'Avoid collecting unnecessary sensitive information.' },
  { ku: 'هیچ جارەکێ فشارێ ل قوتابیان نەکە بۆ گۆتنا ئەزموونێن خۆ یێن کەسی ب شێوەیەکێ گشتی.', ar: 'عدم الضغط على الطلبة أبداً لمشاركة تجاربهم الشخصية علناً.', en: 'Never pressure students to disclose personal experiences publicly.' },
  { ku: 'وێنەگرتن یان بەلاڤکرنا وێنێن قوتابیان نەکە بێ وەرگرتنا مۆڵەتێن پێدڤی.', ar: 'عدم تصوير أو نشر صور الطلبة دون الموافقات المطلوبة.', en: 'Do not photograph or publish students without required permissions.' },
  { ku: 'بکارئینانا ناڤەرۆکێ فێرکاری یێ گونجای لگەل ژیێ قوتابیان.', ar: 'استخدام محتوى تعليمي مناسب لكل فئة عمرية.', en: 'Use age-appropriate educational content.' },
  { ku: 'جهگرێ ڕاوێژکارێن قوتابخانێ یان پسپۆڕێن مۆڵەتدار نینە.', ar: 'عدم الحلول محل المرشد التربوي أو المختصين المرخصين.', en: 'Do not replace school counselors or qualified professionals.' },
  { ku: 'ئاراستەکرنا مەترسیێن جددی یێن پاراستنێ ب ڕێکا ڕێکارێن فەرمی یێن قوتابخانێ.', ar: 'إحالة مخاوف السلامة الجادة عبر إجراءات الحماية المعتمدة في المدرسة.', en: 'Refer serious safety concerns through the school’s approved safeguarding procedures.' },
];

export const ROADMAP_90_DAYS: RoadmapPhase[] = [
  {
    phase: '01',
    title: {
      ku: 'قۆناغا ئێکێ: دامەزراندن و هەماهەنگی',
      ar: 'المرحلة الأولى: التأسيس والتنسيق',
      en: 'Phase One: Foundation and Coordination',
    },
    items: [
      { ku: 'پێشکێشکرنا بیرۆکەیا ڕێکخراوێ بۆ دەستهەڵاتێن ئەکادیمی یێن پەیوەندیدار.', ar: 'تقديم تصور المنظمة للجهات الأكاديمية المعنية.', en: 'Present the organizational concept to relevant academic authorities.' },
      { ku: 'وەرگرتنا مۆڵەتێن پێدڤی.', ar: 'الحصول على الموافقات اللازمة.', en: 'Obtain required permissions.' },
      { ku: 'هەلبژارتنا ئەندامێن دامەزرێنەر.', ar: 'اختيار الأعضاء المؤسسين.', en: 'Select founding members.' },
      { ku: 'دیارکرنا بەرپرسیارەتیێن ڕێکخراوەیی.', ar: 'تحديد المسؤوليات التنظيمية.', en: 'Define organizational responsibilities.' },
      { ku: 'دانانا ڕێکارێن پەیوەندیکرنێ.', ar: 'إرساء إجراءات وآليات التواصل.', en: 'Establish communication procedures.' },
    ],
  },
  {
    phase: '02',
    title: {
      ku: 'قۆناغا دووێ: ئامادەکاری و ڕاهێنان',
      ar: 'المرحلة الثانية: الإعداد والتدريب',
      en: 'Phase Two: Preparation and Training',
    },
    items: [
      { ku: 'ڕاهێنانا ئەندامان ل سەر پێشکێشکرن و پەیوەندیێ.', ar: 'تدريب الأعضاء على التقديم ومهارات التواصل.', en: 'Train members in presentation and communication.' },
      { ku: 'هەلبژارتنا سێ بابەتێن دەستپێکێ یێن هوشیاریێ.', ar: 'اختيار ثلاثة موضوعات توعوية أولية.', en: 'Select three initial awareness topics.' },
      { ku: 'ئامادەکرنا کەرەستێن فێرکاری.', ar: 'إعداد المواد التعليمية.', en: 'Prepare educational materials.' },
      { ku: 'وەرگرتنا پێداچوونا زانستی.', ar: 'الحصول على المراجعة العلمية.', en: 'Obtain scientific review.' },
      { ku: 'هەماهەنگی دگەل قوتابخانەیا دەستپێکێ.', ar: 'التنسيق مع مدرسة أولى للتطبيق.', en: 'Coordinate with an initial school.' },
    ],
  },
  {
    phase: '03',
    title: {
      ku: 'قۆناغا سێیێ: جێبەجێکرن و هەڵسەنگاندن',
      ar: 'المرحلة الثالثة: التنفيذ والتقييم',
      en: 'Phase Three: Implementation and Evaluation',
    },
    items: [
      { ku: 'ئەنجامدانا چالاکیێن ئەزموونی یێن پەسەندکری.', ar: 'تنفيذ الأنشطة التجريبية المعتمدة.', en: 'Conduct approved pilot activities.' },
      { ku: 'کۆمکرنا بۆچوونێن گشتی.', ar: 'جمع التغذية الراجعة العامة.', en: 'Collect general feedback.' },
      { ku: 'هەڵسەنگاندنا گونجایا ناڤەرۆکی.', ar: 'تقييم ملاءمة المحتوى التعليمي.', en: 'Evaluate content suitability.' },
      { ku: 'ئامادەکرنا ڕاپۆرتان.', ar: 'إعداد التقارير التوثيقية.', en: 'Prepare reports.' },
      { ku: 'پێشڤەبرنا بەرنامەی بەری بەرفرەهبوونێ.', ar: 'تحسين البرنامج قبل التوسع.', en: 'Improve the program before expansion.' },
    ],
  },
];
