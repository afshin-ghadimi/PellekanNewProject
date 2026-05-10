export type VideoItem = {
  id: string;
  title: string;
  duration: string;
  teacher: string;
  lesson: string;
  views: string;
  publishedAt: string;
  description: string;
};

export type VideoLesson = {
  lesson: string;
  colorClass: string;
  videos: VideoItem[];
};

export const videoLessons: VideoLesson[] = [
  {
    lesson: "زیست",
    colorClass: "video-lesson-bio",
    videos: [
      {
        id: "bio-1",
        title: "تنظیم عصبی | نورون و سیناپس",
        duration: "۱۴:۲۰",
        teacher: "استاد محمدی",
        lesson: "زیست",
        views: "۲.۳ هزار",
        publishedAt: "۳ روز پیش",
        description:
          "مرور مفهومی نورون، سیناپس و انتقال پیام عصبی با تکنیک‌های تستی کنکوری.",
      },
      {
        id: "bio-2",
        title: "حواس | بینایی و شنوایی",
        duration: "۱۱:۴۵",
        teacher: "استاد محمدی",
        lesson: "زیست",
        views: "۱.۸ هزار",
        publishedAt: "۶ روز پیش",
        description:
          "تحلیل مسیرهای بینایی و شنوایی به همراه نکات دام‌دار پرتکرار آزمون‌ها.",
      },
    ],
  },
  {
    lesson: "شیمی",
    colorClass: "video-lesson-chem",
    videos: [
      {
        id: "chem-1",
        title: "استوکیومتری | نسبت مولی",
        duration: "۱۲:۱۰",
        teacher: "استاد مرادی",
        lesson: "شیمی",
        views: "۲.۹ هزار",
        publishedAt: "۱ هفته پیش",
        description:
          "حل سریع سوال‌های نسبت مولی با استفاده از روش تبدیل واحد و میانبرهای محاسباتی.",
      },
      {
        id: "chem-2",
        title: "ترموشیمی | انرژی واکنش‌ها",
        duration: "۱۶:۰۵",
        teacher: "استاد مرادی",
        lesson: "شیمی",
        views: "۱.۵ هزار",
        publishedAt: "۲ هفته پیش",
        description:
          "زرد انرژی پیوند، آنتالپی و استراتژی حل تست‌های ترکیبی ترموشیمی.",
      },
    ],
  },
  {
    lesson: "فیزیک",
    colorClass: "video-lesson-physics",
    videos: [
      {
        id: "physics-1",
        title: "الکتریسیته ساکن | میدان الکتریکی",
        duration: "۱۳:۵۰",
        teacher: "استاد انصاری",
        lesson: "فیزیک",
        views: "۱.۲ هزار",
        publishedAt: "۵ روز پیش",
        description:
          "مرور میدان الکتریکی، برآیند برداری و حل سوال‌های چندمرحله‌ای کنکور.",
      },
      {
        id: "physics-2",
        title: "حرکت شناسی | نمودار مکان-زمان",
        duration: "۱۰:۳۵",
        teacher: "استاد انصاری",
        lesson: "فیزیک",
        views: "۲.۱ هزار",
        publishedAt: "۹ روز پیش",
        description:
          "برداشت سریع از نمودارها و تکنیک تبدیل سوال‌های نموداری به روابط ساده.",
      },
    ],
  },
  {
    lesson: "ریاضی",
    colorClass: "video-lesson-math",
    videos: [
      {
        id: "math-1",
        title: "تابع | دامنه و برد",
        duration: "۹:۵۸",
        teacher: "استاد جلالی",
        lesson: "ریاضی",
        views: "۳.۱ هزار",
        publishedAt: "۴ روز پیش",
        description:
          "روش تشخیص سریع دامنه و برد در تست‌های تابع با الگوهای پرتکرار.",
      },
      {
        id: "math-2",
        title: "حد و پیوستگی | تکنیک‌های تستی",
        duration: "۱۵:۱۲",
        teacher: "استاد جلالی",
        lesson: "ریاضی",
        views: "۲.۴ هزار",
        publishedAt: "۱ هفته پیش",
        description:
          "حل تیپ‌های مهم حد و پیوستگی با تمرکز روی سوال‌های زمان‌بر کنکور.",
      },
    ],
  },
];

export const allVideos: VideoItem[] = videoLessons.flatMap((lesson) => lesson.videos);
