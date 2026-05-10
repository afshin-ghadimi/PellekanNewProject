import { useEffect, useState } from "react";
import { Button } from "@mui/material";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import Groups2RoundedIcon from "@mui/icons-material/Groups2Rounded";
import WorkspacePremiumRoundedIcon from "@mui/icons-material/WorkspacePremiumRounded";
import MenuBookRoundedIcon from "@mui/icons-material/MenuBookRounded";
import BiotechRoundedIcon from "@mui/icons-material/BiotechRounded";
import ScienceRoundedIcon from "@mui/icons-material/ScienceRounded";
import CalculateRoundedIcon from "@mui/icons-material/CalculateRounded";
import AutoStoriesRoundedIcon from "@mui/icons-material/AutoStoriesRounded";
import ArrowBackRoundedIcon from "@mui/icons-material/ArrowBackRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import { Link } from "react-router-dom";
import manImage from "../assets/man.png";
import smilingWomanImage from "../assets/Smiling woman with educational book.png";
import zardImage from "../assets/zard.png";
import type { ArticleSummaryDto } from "../api/article";
import { fetchArticles } from "../api/article";
import { API_BASE_URL } from "../api/http";
import {
  getProgramBrandSuffix,
  getStoredGradeId,
} from "../utils/program-labels";

function LandingPage() {
  const gradeId = getStoredGradeId();
  //const programWord = getProgramWord(gradeId);
  const brandSuffix = getProgramBrandSuffix(gradeId);
  const [activeSlide, setActiveSlide] = useState(0);
  const [latestArticles, setLatestArticles] = useState<ArticleSummaryDto[]>([]);

  const heroSlides = [
    {
      overline: "برنامه ویژه دوازدهمی‌ها",
      title: "کتاب زرد ۸ دوره کنکور سراسری",
      highlight: "یک جمع‌بندی عالی با روش بازیابی",
      description: [
        "با کتاب های  زرد کانون جمع بندی کنید. پاسخ های خود را در برنامه کتاب زرد پلکان وارد کنید. در پایان، تمام اشتباهات و جواب نداده هایتان را در قالب یک جزوه دریافت کنید، کار کنید و یادگیری ناقص تان را کامل کنید و سپس آماده و مطمئن به سراغ کنکور سراسری بروید.",
      ],
      image: zardImage,
      blobClassName: "landing-blob--yellow",
    },
    {
      overline: ` سه هفته طلایی نوروز `,
      title: `باپلکان نوروزی و کتاب نوروز`,
      highlight: "یک نوروز عالی با روش بازیابی",
      description: [
        `کتاب نوروز شامل بهترین و موثرترین مطالب برای زرد است. اگر هم تا کنون چیزی نخوانده‌اید این روش عالی به شما توصیه می شود.`,
        "صبح‌ها آزمون می دهید و عصرها یک بار دیگر به سراغ جواب نداده‌ها و اشتباهات‌تان می‌روید. این روش یک یادگیری فعال در زمان کوتاه برای شماست.",
      ],
      image: manImage,
    },
    {
      overline: "برنامه ویژه دوازدهمی‌ها",
      title: "جمع‌بندی نیم‌سال دوم دوازدهم",
      highlight: "یک جمع‌بندی عالی با روش بازیابی",
      description: [
        "کتاب جمع‌بندی دوازدهم، شامل  بهترین و موثرترین سوالات پایه دوازدهم. شما در این مقطع از سال به آزمون‌های ۴, ۵ و ۶ کتاب که شامل سوالات مهم نیم‌سال دوم است پاسخ می‌دهید.",
        "صبح‌ها آزمون می‌دهید و بعدازظهر دوباره به سراغ سوال‌هایی که پاسخ نداده‌اید یا اشتباه حل کرده‌اید می‌روید. این کار به شما کمک می‌کند در مدت زمان کوتاه، یادگیری فعال و مؤثری داشته باشید.",
      ],
      image: smilingWomanImage,
    },
  ];

  const goToSlide = (index: number) => {
    setActiveSlide(index);
  };

  const goNextSlide = () => {
    setActiveSlide((prev) => (prev + 1) % heroSlides.length);
  };

  const goPrevSlide = () =>
    setActiveSlide(
      (prev) => (prev - 1 + heroSlides.length) % heroSlides.length,
    );

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 20_000);
    return () => window.clearInterval(interval);
  }, [heroSlides.length]);

  useEffect(() => {
    let cancelled = false;
    fetchArticles({
      page: 1,
      pageSize: 4,
      status: 1,
    })
      .then((result) => {
        if (!cancelled) {
          setLatestArticles(result.items ?? []);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setLatestArticles([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const normalizedBase = API_BASE_URL.replace(/\/$/, "").replace(/\/api$/, "");
  const resolveAssetUrl = (value?: string) => {
    if (!value) {
      return "";
    }
    if (/^https?:\/\//.test(value)) {
      return value;
    }
    if (value.startsWith("/")) {
      return `${normalizedBase}${value}`;
    }
    return `${normalizedBase}/${value}`;
  };

  const toPreview = (value: string, length = 120) => {
    const clean = value.trim();
    if (clean.length <= length) {
      return clean;
    }
    return `${clean.slice(0, length).trimEnd()}...`;
  };

  const currentSlide = heroSlides[activeSlide];
  return (
    <main className="landing-root" dir="rtl">
      <header className="landing-header">
        <div className="landing-brand">
          <span className="landing-brand-logo ">پلکان</span>
          <span className="landing-brand-title">{brandSuffix}</span>
        </div>

        <nav className="landing-nav"></nav>

        <div className="landing-auth-actions">
          <Button
            component={Link}
            to="/register"
            className="landing-register-btn"
          >
            ثبت نام
          </Button>
          <Button component={Link} to="/login" className="landing-login-btn">
            ورود
          </Button>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-text">
          <div key={`text-${activeSlide}`} className="landing-hero-slide">
            <p className="landing-hero-overline">{currentSlide.overline}</p>
            <h1 className="landing-hero-title">
              {currentSlide.title}
              <br />
              {currentSlide.highlight && <span>{currentSlide.highlight}</span>}
            </h1>
            <div
              className="landing-hero-visual landing-hero-visual-mobile"
              aria-hidden="true"
            >
              <div
                className={`landing-blob ${currentSlide.blobClassName ?? ""}`}
              />
              <img
                className="landing-man-photo"
                src={currentSlide.image}
                alt=""
              />
              <div className="landing-subject-icon landing-subject-bio">
                <BiotechRoundedIcon />
              </div>
              <div className="landing-subject-icon landing-subject-chem">
                <ScienceRoundedIcon />
              </div>
              <div className="landing-subject-icon landing-subject-math">
                <CalculateRoundedIcon />
              </div>
              <div className="landing-subject-icon landing-subject-physics">
                <AutoStoriesRoundedIcon />
              </div>
            </div>
            <div className="landing-hero-description">
              {currentSlide.description.map((paragraph, index) => (
                <p key={paragraph.slice(0, 8) + index}>{paragraph}</p>
              ))}
            </div>

            <div className="landing-hero-benefits">
              <span>
                <CheckCircleRoundedIcon /> یادگیری با بازیابی
              </span>
              <span>
                <CheckCircleRoundedIcon /> بازخورد سریع
              </span>
              <span>
                <CheckCircleRoundedIcon /> دریافت کارنامه
              </span>
              <span>
                <CheckCircleRoundedIcon />
                مقایسه عملکرد با هدف گذاری
              </span>
              <span>
                <CheckCircleRoundedIcon />
                جزوه طلایی برای مرور اثربخش
              </span>
            </div>

            <div className="landing-hero-actions">
              <Button
                component={Link}
                to="/register"
                className="landing-start-btn"
              >
                شروع کن
              </Button>
            </div>
          </div>
        </div>

        <div className="landing-hero-visual" aria-hidden="true">
          <div key={`visual-${activeSlide}`} className="landing-hero-slide">
            <div
              className={`landing-blob ${currentSlide.blobClassName ?? ""}`}
            />
            <img
              className="landing-man-photo"
              src={currentSlide.image}
              alt=""
            />
            <div className="landing-subject-icon landing-subject-bio">
              <BiotechRoundedIcon />
            </div>
            <div className="landing-subject-icon landing-subject-chem">
              <ScienceRoundedIcon />
            </div>
            <div className="landing-subject-icon landing-subject-math">
              <CalculateRoundedIcon />
            </div>
            <div className="landing-subject-icon landing-subject-physics">
              <AutoStoriesRoundedIcon />
            </div>
          </div>
        </div>

        <div className="landing-hero-controls">
          <div className="landing-hero-carousel">
            <button
              type="button"
              className="landing-hero-carousel-nav"
              aria-label="اسلاید قبل"
              onClick={goPrevSlide}
            >
              <ArrowForwardRoundedIcon fontSize="small" />
            </button>
            <div className="landing-hero-bullets" role="tablist">
              {heroSlides.map((_slide, index) => (
                <button
                  key={index}
                  type="button"
                  role="tab"
                  aria-label={`اسلاید ${index + 1}`}
                  aria-selected={index === activeSlide}
                  className={`landing-hero-carousel-dot${
                    index === activeSlide
                      ? " landing-hero-carousel-dot--active"
                      : ""
                  }`}
                  onClick={() => goToSlide(index)}
                />
              ))}
            </div>
            <button
              type="button"
              className="landing-hero-carousel-nav"
              aria-label="اسلاید بعد"
              onClick={goNextSlide}
            >
              <ArrowBackRoundedIcon fontSize="small" />
            </button>
          </div>
        </div>
      </section>

      <section className="landing-stats" id="stats">
        <article className="landing-stat-card">
          <MenuBookRoundedIcon />
          <strong>+۱۰ هزار</strong>
          <span>آزمون و تمرین آنلاین</span>
        </article>
        <article className="landing-stat-card">
          <SchoolRoundedIcon />
          <strong>+۲۰۰</strong>
          <span>دبیر و مشاور تخصصی</span>
        </article>
        <article className="landing-stat-card">
          <Groups2RoundedIcon />
          <strong>+۶۰ هزار</strong>
          <span>دانش آموز در مسیر رشد</span>
        </article>
        <article className="landing-stat-card">
          <WorkspacePremiumRoundedIcon />
          <strong>+۶ هزار</strong>
          <span>درس و محتوای تایید شده</span>
        </article>
      </section>

      <section className="landing-latest-articles" id="latest-articles">
        <div className="landing-latest-articles-header">
          <h2>آخرین مقالات</h2>
          <Button
            component={Link}
            to="/articles"
            className="landing-latest-articles-link"
          >
            مشاهده همه
          </Button>
        </div>
        <div className="landing-latest-articles-grid">
          {latestArticles.length ? (
            latestArticles.map((article) => (
              <article key={article.id} className="landing-latest-article-card">
                {article.banner ? (
                  <img
                    className="landing-latest-article-image"
                    src={resolveAssetUrl(article.banner)}
                    alt={article.title}
                  />
                ) : null}
                <div className="landing-latest-article-content">
                  <h3>{article.title}</h3>
                  <p>{toPreview(article.abstract || "بدون توضیح")}</p>
                  <Button
                    component={Link}
                    to={`/article/${article.id}`}
                    className="landing-latest-article-read-btn"
                  >
                    مطالعه مقاله
                  </Button>
                </div>
              </article>
            ))
          ) : (
            <p className="landing-latest-articles-empty">
              فعلا مقاله‌ای برای نمایش وجود ندارد.
            </p>
          )}
        </div>
      </section>
    </main>
  );
}

export default LandingPage;
