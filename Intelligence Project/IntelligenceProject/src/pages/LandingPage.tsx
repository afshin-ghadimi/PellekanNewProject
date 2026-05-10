import { Link } from "react-router-dom";
import boyImage from "../assets/boy.png";
import "../styles/landing.css";

function LandingPage() {
  const heroContent = {
    overline: "آموزش هوش ویژه آزمون تیزهوشان و نمونه دولتی",
    title: "",
    highlight: "آمادگی هدفمند دانش‌آموزان برای آزمون ورودی مدارس برتر",
    description:
      "این پروژه برای آشنایی عمیق با مباحث هوش و تمرین مستمر طراحی شده است تا دانش‌آموزان با سوالات واقعی و استاندارد، مهارت لازم برای موفقیت در آزمون‌های تیزهوشان و نمونه دولتی را به‌دست آورند.",
  };

  const stats = [
    { value: "5", label: "مبحث اصلی هوش" },
    { value: "+12K", label: "سوال استاندارد تمرینی" },
    { value: "24/7", label: "تمرین و مرور مستمر" },
    { value: "100%", label: "تمرکز بر آزمون ورودی" },
  ];

  const featureCards = [
    {
      icon: "🧠",
      title: "آشنایی ساختارمند با مباحث هوش",
      text: "یادگیری مرحله‌به‌مرحله ۵ مبحث اصلی هوش با مثال‌های آموزشی و نکته‌محور.",
    },
    {
      icon: "📊",
      title: "بانک سوال هدفمند",
      text: "دسترسی به سوالات متنوع و استاندارد برای هر مبحث متناسب با سطح دانش‌آموز.",
    },
    {
      icon: "🎯",
      title: "تمرین و تثبیت مهارت",
      text: "تمرین‌های پیوسته برای افزایش سرعت، دقت و تسلط در پاسخ‌دهی به سوالات هوش.",
    },
    {
      icon: "⚡",
      title: "آمادگی برای آزمون واقعی",
      text: "شبیه‌سازی فضای آزمون ورودی مدارس تیزهوشان و نمونه دولتی برای آمادگی کامل.",
    },
  ];

  const benefits = [
    "پوشش کامل: هوش منطقی، عددی، کلامی، تصویری و فضایی، تحلیلی",
    "تمرین طبقه‌بندی‌شده از سطح پایه تا پیشرفته",
    "مرور مستمر برای افزایش سرعت و دقت در آزمون",
    "مناسب دانش‌آموزان متقاضی مدارس تیزهوشان و نمونه دولتی",
  ];

  return (
    <main className="landing" dir="rtl">
      <header className="landing-header">
        <div className="landing-brand">
          <span className="landing-brand-badge">هوش</span>
          <span className="landing-brand-title">روزانه</span>
        </div>
        <nav className="landing-nav">
          <a href="#features">قابلیت‌ها</a>
          <a href="#stats">آمار</a>
        </nav>
        <div className="landing-actions">
          <Link to="/login" className="btn btn-ghost">
            ورود
          </Link>
          <Link to="/register" className="btn btn-primary">
            شروع رایگان
          </Link>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-copy">
          <p className="landing-overline">{heroContent.overline}</p>
          <h1 className="landing-title">
            {heroContent.title}
            <span>{heroContent.highlight}</span>
          </h1>
          <p className="landing-desc">{heroContent.description}</p>

          <div className="landing-benefits">
            {benefits.map((item) => (
              <span key={item}>✓ {item}</span>
            ))}
          </div>
        </div>

        <div className="landing-hero-visual" aria-hidden="true">
          <div className="hero-image-shell">
            <img className="hero-boy-image" src={boyImage} alt="دانش‌آموز" />
            <div className="ai-chip ai-chip-logical" title="هوش منطقی">
              <svg viewBox="0 0 24 24" role="presentation" aria-hidden="true">
                <defs>
                  <linearGradient id="lgLogic" x1="3" y1="4" x2="21" y2="20">
                    <stop offset="0" stopColor="#14b8a6" />
                    <stop offset="1" stopColor="#0f766e" />
                  </linearGradient>
                </defs>
                <rect
                  x="3.3"
                  y="4.3"
                  width="6.4"
                  height="4.4"
                  rx="1.4"
                  fill="url(#lgLogic)"
                />
                <rect
                  x="14.3"
                  y="4.3"
                  width="6.4"
                  height="4.4"
                  rx="1.4"
                  fill="url(#lgLogic)"
                />
                <rect
                  x="8.8"
                  y="15.4"
                  width="6.4"
                  height="4.4"
                  rx="1.4"
                  fill="url(#lgLogic)"
                />
                <path d="M6.5 8.9v2.5h11v-2.5M12 11.4v4" />
                <circle
                  cx="6.5"
                  cy="11.4"
                  r="1.1"
                  fill="#99f6e4"
                  stroke="none"
                />
                <circle
                  cx="17.5"
                  cy="11.4"
                  r="1.1"
                  fill="#99f6e4"
                  stroke="none"
                />
                <circle
                  cx="12"
                  cy="15.4"
                  r="1.1"
                  fill="#99f6e4"
                  stroke="none"
                />
              </svg>
            </div>
            <div className="ai-chip ai-chip-numeric" title="هوش عددی">
              <svg viewBox="0 0 24 24" role="presentation" aria-hidden="true">
                <defs>
                  <linearGradient id="lgNumeric" x1="4" y1="4" x2="20" y2="20">
                    <stop offset="0" stopColor="#3b82f6" />
                    <stop offset="1" stopColor="#1e40af" />
                  </linearGradient>
                </defs>
                <rect
                  x="4.2"
                  y="3.5"
                  width="15.6"
                  height="17"
                  rx="2.4"
                  fill="url(#lgNumeric)"
                />
                <rect
                  x="6.8"
                  y="6.6"
                  width="10.4"
                  height="2.1"
                  rx="1"
                  fill="#dbeafe"
                  stroke="none"
                />
                <rect
                  x="7"
                  y="10.8"
                  width="2.8"
                  height="2.6"
                  rx="0.8"
                  fill="#eff6ff"
                  stroke="none"
                />
                <rect
                  x="10.6"
                  y="10.8"
                  width="2.8"
                  height="2.6"
                  rx="0.8"
                  fill="#eff6ff"
                  stroke="none"
                />
                <rect
                  x="14.2"
                  y="10.8"
                  width="2.8"
                  height="2.6"
                  rx="0.8"
                  fill="#eff6ff"
                  stroke="none"
                />
                <rect
                  x="7"
                  y="14.3"
                  width="6.4"
                  height="2.6"
                  rx="0.8"
                  fill="#eff6ff"
                  stroke="none"
                />
                <rect
                  x="14.2"
                  y="14.3"
                  width="2.8"
                  height="2.6"
                  rx="0.8"
                  fill="#eff6ff"
                  stroke="none"
                />
              </svg>
            </div>
            <div className="ai-chip ai-chip-verbal" title="هوش کلامی">
              <svg viewBox="0 0 24 24" role="presentation" aria-hidden="true">
                <defs>
                  <linearGradient id="lgVerbal" x1="4" y1="5" x2="20" y2="18">
                    <stop offset="0" stopColor="#a855f7" />
                    <stop offset="1" stopColor="#7e22ce" />
                  </linearGradient>
                </defs>
                <path
                  d="M5 5.2h14a1.8 1.8 0 0 1 1.8 1.8v7.4a1.8 1.8 0 0 1-1.8 1.8H11l-4.8 3.5V16.2H5A1.8 1.8 0 0 1 3.2 14.4V7A1.8 1.8 0 0 1 5 5.2Z"
                  fill="url(#lgVerbal)"
                />
                <path d="M7.4 9.2h9.2M7.4 11.9h6.2" />
                <circle
                  cx="16.6"
                  cy="16.6"
                  r="2.8"
                  fill="#ede9fe"
                  stroke="none"
                />
                <path d="M15.4 16.6h2.4M16.6 15.4v2.4" />
              </svg>
            </div>
            <div className="ai-chip ai-chip-visual" title="هوش تصویری و فضایی">
              <svg viewBox="0 0 24 24" role="presentation" aria-hidden="true">
                <defs>
                  <linearGradient id="lgVisualA" x1="12" y1="3" x2="12" y2="21">
                    <stop offset="0" stopColor="#2dd4bf" />
                    <stop offset="1" stopColor="#0f766e" />
                  </linearGradient>
                </defs>
                <path
                  d="M12 3.2 4.9 7.2v9.6l7.1 4 7.1-4V7.2l-7.1-4Z"
                  fill="url(#lgVisualA)"
                />
                <path d="M4.9 7.2 12 11.2l7.1-4M12 11.2v9.6" />
                <path d="M8.2 9.2 15.8 13.5" opacity="0.55" />
                <circle cx="12" cy="3.2" r="1.1" fill="#99f6e4" stroke="none" />
              </svg>
            </div>
            <div className="ai-chip ai-chip-analytical" title="هوش تحلیلی">
              <svg viewBox="0 0 24 24" role="presentation" aria-hidden="true">
                <defs>
                  <linearGradient id="lgAnalytic" x1="4" y1="4" x2="20" y2="20">
                    <stop offset="0" stopColor="#f59e0b" />
                    <stop offset="1" stopColor="#b45309" />
                  </linearGradient>
                </defs>
                <rect
                  x="4.2"
                  y="4.2"
                  width="15.6"
                  height="15.6"
                  rx="2.4"
                  fill="url(#lgAnalytic)"
                />
                <path d="M7 16.2v-3.7M11.2 16.2V9M15.4 16.2v-6" />
                <path d="M6 18.4h12" />
                <circle
                  cx="16.9"
                  cy="8.2"
                  r="2.2"
                  fill="#fde68a"
                  stroke="none"
                />
                <path d="m18.5 9.8 1.8 1.8" />
              </svg>
            </div>
          </div>
        </div>
      </section>

      <section className="landing-stats" id="stats">
        {stats.map((item) => (
          <article key={item.label} className="landing-stat-card">
            <strong>{item.value}</strong>
            <span>{item.label}</span>
          </article>
        ))}
      </section>

      <section className="landing-features" id="features">
        {featureCards.map((item) => (
          <article key={item.title} className="landing-feature-card">
            <div className="feature-icon">{item.icon}</div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

export default LandingPage;
