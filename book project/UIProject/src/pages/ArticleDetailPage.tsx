import { Box, Chip, Divider, Stack, Typography, Button } from "@mui/material";
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import type { ArticleDetailDto } from "../api/article";
import { fetchArticle } from "../api/article";
import { API_BASE_URL } from "../api/http";
import { toPersianDigits } from "../utils/number";

function ArticleDetailPage() {
  const { articleId } = useParams<{ articleId: string }>();
  const [article, setArticle] = useState<ArticleDetailDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const fa = (value: string | number) => toPersianDigits(value);
  const convertHtmlTextDigitsToPersian = (html: string) => {
    if (!html || typeof window === "undefined") {
      return html;
    }
    const root = document.createElement("div");
    root.innerHTML = html;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node = walker.nextNode();
    while (node) {
      const textNode = node as Text;
      textNode.nodeValue = toPersianDigits(textNode.nodeValue ?? "");
      node = walker.nextNode();
    }
    return root.innerHTML;
  };

  useEffect(() => {
    if (!articleId) {
      setError("مقاله‌ای انتخاب نشده است.");
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    fetchArticle(Number(articleId))
      .then((result) => {
        if (!cancelled) {
          setArticle(result);
          setError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setError("امکان بارگذاری مقاله وجود ندارد.");
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [articleId]);

  const resolveAssetUrl = (value?: string) => {
    const normalizedBase = API_BASE_URL.replace(/\/$/, "").replace(
      /\/api$/,
      "",
    );
    if (!value) return "";
    if (/^https?:\/\//.test(value)) {
      return value;
    }
    if (value.startsWith("/")) {
      return `${normalizedBase}${value}`;
    }
    return `${normalizedBase}/${value}`;
  };

  const navigateToArticles = (params: Record<string, string>) => {
    const search = new URLSearchParams(params);
    navigate(`/articles?${search.toString()}`);
  };

  if (loading) {
    return (
      <Box className="article-detail-root">
        <Typography>در حال بارگذاری...</Typography>
      </Box>
    );
  }

  if (error || !article) {
    return (
      <Box className="article-detail-root">
        <Typography color="error">{error || "مقاله‌ای پیدا نشد."}</Typography>
      </Box>
    );
  }

  const authorLabel = (article.writer ?? article.authorName ?? "").trim();
  const categoryLabel = (article.category?.name ?? "بدون دسته‌بندی").trim();
  const dateValue = new Date(article.dateTime);
  const formattedDate = `${dateValue.toLocaleDateString("fa-IR", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  })} - ${dateValue.toLocaleTimeString("fa-IR", { hour: "2-digit", minute: "2-digit" })}`;
  const articleBodyWithPersianDigits = convertHtmlTextDigitsToPersian(
    article.text ?? "",
  );

  const readingMinutes = (() => {
    const plain = (article.text ?? "")
      .replace(/<[^>]*>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const words = plain ? plain.split(" ").length : 0;
    return Math.max(1, Math.ceil(words / 200));
  })();

  return (
    <Box className="article-detail-root">
      <Box className="article-detail-card">
        <Box className="article-detail-hero">
          {article.banner ? (
            <Box
              component="img"
              className="article-detail-hero-image"
              src={resolveAssetUrl(article.banner)}
              alt={article.title}
            />
          ) : null}
        </Box>
        <Stack className="article-detail-info" spacing={2}>
          <Stack
            direction="row"
            flexWrap="wrap"
            alignItems="center"
            justifyContent="flex-start"
            spacing={1}
            sx={{
              width: "100%",
              direction: "rtl",
              textAlign: "right",
              color: "rgba(31, 43, 92, 0.70)",
              "& > *": { lineHeight: 1.2 },
            }}
          >
            <Box
              component="span"
              role={article.category?.id ? "button" : undefined}
              tabIndex={article.category?.id ? 0 : undefined}
              onClick={() => {
                if (article.category?.id) {
                  navigateToArticles({
                    categoryId: String(article.category.id),
                  });
                }
              }}
              onKeyDown={(event) => {
                if (!article.category?.id) return;
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  navigateToArticles({
                    categoryId: String(article.category.id),
                  });
                }
              }}
              sx={{
                cursor: article.category?.id ? "pointer" : "default",
                marginLeft: "5px",
                textUnderlineOffset: "3px",
              }}
            >
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, color: "#1f2b5cb3", display: "inline" }}
              >
                {fa(categoryLabel)}
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ opacity: 0.5 }}>
              |
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 600 }}>
              {fa(formattedDate)}
            </Typography>
            <Typography variant="caption" sx={{ opacity: 0.5 }}>
              |
            </Typography>
            <Typography variant="caption" sx={{ fontWeight: 700 }}>
              مطالعه {fa(readingMinutes)} دقیقه
            </Typography>
            {authorLabel ? (
              <>
                <Typography variant="caption" sx={{ opacity: 0.5 }}>
                  |
                </Typography>
                <Box
                  component="span"
                  role="button"
                  tabIndex={0}
                  onClick={() => navigateToArticles({ writer: authorLabel })}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      navigateToArticles({ writer: authorLabel });
                    }
                  }}
                  sx={{
                    cursor: "pointer",
                    textUnderlineOffset: "3px",
                    fontWeight: 700,
                    color: "#1f2b5cb3",
                  }}
                >
                  {fa(authorLabel)}
                </Box>
              </>
            ) : null}
          </Stack>
          <Typography
            variant="h3"
            sx={{
              fontWeight: 700,
              fontSize: "2rem",
            }}
          >
            {fa(article.title)}
          </Typography>
          <Typography variant="body1" className="article-detail-abstract">
            {fa(article.abstract)}
          </Typography>
        </Stack>
        <Divider />
        <Box
          className="article-detail-body"
          dangerouslySetInnerHTML={{ __html: articleBodyWithPersianDigits }}
        />
        {(article.tags ?? []).length ? (
          <Box
            className="article-detail-tags"
            sx={{ px: { xs: 2, sm: 4 }, py: 3 }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 900, mb: 1 }}>
              برچسب‌ها
            </Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap">
              {(article.tags ?? []).map((tag) => (
                <Chip
                  key={tag.id}
                  label={fa(tag.tagName)}
                  size="small"
                  clickable
                  onClick={() => navigateToArticles({ tagName: tag.tagName })}
                  sx={{
                    bgcolor: "rgba(77, 138, 208, 0.10)",
                    border: "1px solid rgba(77, 138, 208, 0.20)",
                    fontWeight: 700,
                    color: "#1f2b5c",
                    "& .MuiChip-label": { color: "#1f2b5c" },
                    "&:hover": {
                      bgcolor: "rgba(77, 138, 208, 0.16)",
                    },
                  }}
                />
              ))}
            </Stack>
          </Box>
        ) : null}
        {article.attachments?.length ? (
          <Box className="article-detail-attachments">
            <Typography variant="h6">پیوست‌ها</Typography>
            <Stack spacing={1}>
              {article.attachments.map((attachment) => (
                <Button
                  key={attachment.id}
                  variant="text"
                  href={resolveAssetUrl(attachment.fileName)}
                  target="_blank"
                  rel="noreferrer"
                >
                  {fa(attachment.title || attachment.fileName)}
                </Button>
              ))}
            </Stack>
          </Box>
        ) : null}
      </Box>
    </Box>
  );
}

export default ArticleDetailPage;
