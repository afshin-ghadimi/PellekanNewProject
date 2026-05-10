import { AccessTime, Visibility } from "@mui/icons-material";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  CardActionArea,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import { useEffect, useMemo, useState } from "react";
import type {
  ArticleListQuery,
  ArticleListResult,
  ArticleSummaryDto,
  CategoryDto,
} from "../api/article";
import { fetchArticles, fetchCategories } from "../api/article";
import { API_BASE_URL } from "../api/http";
import { toEnglishDigits, toPersianDigits } from "../utils/number";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

function ArticleListPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [articles, setArticles] = useState<ArticleSummaryDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    categoryId: "",
  });
  const [query, setQuery] = useState<ArticleListQuery>({
    page: 1,
    pageSize: 6,
    status: 1,
  });
  const [loading, setLoading] = useState(false);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
  }, []);

  const updateSearchParams = (apply: (params: URLSearchParams) => void) => {
    const next = new URLSearchParams(searchParams);
    apply(next);
    setSearchParams(next);
  };

  useEffect(() => {
    const page = Number(searchParams.get("page") ?? 1) || 1;
    const pageSize = Number(searchParams.get("pageSize") ?? 6) || 6;
    const search = (searchParams.get("search") ?? "").trim();
    const categoryIdRaw = (searchParams.get("categoryId") ?? "").trim();
    const categoryId = categoryIdRaw ? Number(categoryIdRaw) : undefined;
    const tagName = (searchParams.get("tagName") ?? "").trim();
    const writer = (searchParams.get("writer") ?? "").trim();

    setFilters({
      search,
      categoryId: categoryIdRaw,
    });

    setQuery({
      page: page < 1 ? 1 : page,
      pageSize: pageSize < 1 ? 6 : Math.min(50, pageSize),
      status: 1,
      search: search || undefined,
      categoryId,
      tagName: tagName || undefined,
      writer: writer || undefined,
    });
  }, [searchParams]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchArticles(query)
      .then((result: ArticleListResult) => {
        if (cancelled) {
          return;
        }
        setArticles(result.items ?? []);
        setTotalCount(result.totalCount ?? 0);
      })
      .catch(() => {
        if (!cancelled) {
          setArticles([]);
          setTotalCount(0);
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
  }, [query]);

  const pageCount = useMemo(() => {
    const size = query.pageSize ?? 6;
    if (size <= 0) {
      return 1;
    }
    return Math.max(1, Math.ceil((totalCount || 0) / size));
  }, [query.pageSize, totalCount]);

  const applyFilters = () => {
    updateSearchParams((next) => {
      const search = filters.search.trim();
      if (search) {
        next.set("search", search);
      } else {
        next.delete("search");
      }

      if (filters.categoryId) {
        next.set("categoryId", filters.categoryId);
      } else {
        next.delete("categoryId");
      }

      next.set("page", "1");
    });
  };

  const openSearchDialog = () => setIsSearchOpen(true);
  const closeSearchDialog = () => setIsSearchOpen(false);
  const applyFiltersAndClose = () => {
    applyFilters();
    closeSearchDialog();
  };

  const handlePageChange = (next: number) => {
    updateSearchParams((params) => {
      params.set("page", String(Math.max(1, next)));
    });
  };

  const handlePageSizeChange = (size: number) => {
    updateSearchParams((params) => {
      const safe = Math.max(1, Math.min(50, size || 6));
      params.set("pageSize", String(safe));
      params.set("page", "1");
    });
  };

  const normalizedBase = API_BASE_URL.replace(/\/$/, "").replace(/\/api$/, "");
  const fa = (value: string | number) => toPersianDigits(value);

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

  const activeSearch = (searchParams.get("search") ?? "").trim();
  const activeTagName = (searchParams.get("tagName") ?? "").trim();
  const activeWriter = (searchParams.get("writer") ?? "").trim();
  const activeCategoryIdRaw = (searchParams.get("categoryId") ?? "").trim();
  const activeCategoryId = activeCategoryIdRaw
    ? Number(activeCategoryIdRaw)
    : null;
  const activeCategoryName = activeCategoryId
    ? categories.find((category) => category.id === activeCategoryId)?.name
    : null;

  return (
    <Box className="article-list-root">
      <Stack spacing={3}>
        <Card className="article-list-hero">
          <CardContent>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              flexWrap="wrap"
            >
              <Box>
                <Typography variant="h4">مقالات ما</Typography>
                <Typography variant="body2" color="text.secondary">
                  جدیدترین مقالات آموزشی را مرور کن، انتخاب کن و مطالعه کن.
                </Typography>
              </Box>
              <Box className="article-list-hero-actions">
                <IconButton
                  className="article-search-trigger"
                  onClick={openSearchDialog}
                  aria-label="جستجو"
                >
                  <SearchRoundedIcon />
                </IconButton>
              </Box>
            </Stack>
          </CardContent>
        </Card>

        {activeSearch || activeTagName || activeWriter || activeCategoryId ? (
          <Stack
            direction="row"
            spacing={1}
            flexWrap="wrap"
            alignItems="center"
          >
            {activeSearch ? (
              <Chip
                label={`جستجو: ${fa(activeSearch)}`}
                size="small"
                onDelete={() =>
                  updateSearchParams((next) => {
                    next.delete("search");
                    next.set("page", "1");
                  })
                }
                sx={{ bgcolor: "rgba(31, 43, 92, 0.06)", fontWeight: 700 }}
              />
            ) : null}
            {activeCategoryId ? (
              <Chip
                label={`دسته‌بندی: ${fa(activeCategoryName ?? activeCategoryId)}`}
                size="small"
                onDelete={() =>
                  updateSearchParams((next) => {
                    next.delete("categoryId");
                    next.set("page", "1");
                  })
                }
                sx={{ bgcolor: "rgba(31, 43, 92, 0.06)", fontWeight: 700 }}
              />
            ) : null}
            {activeTagName ? (
              <Chip
                label={`برچسب: ${fa(activeTagName)}`}
                size="small"
                onDelete={() =>
                  updateSearchParams((next) => {
                    next.delete("tagName");
                    next.set("page", "1");
                  })
                }
                sx={{ bgcolor: "rgba(77, 138, 208, 0.08)", fontWeight: 700 }}
              />
            ) : null}
            {activeWriter ? (
              <Chip
                label={`نویسنده: ${fa(activeWriter)}`}
                size="small"
                onDelete={() =>
                  updateSearchParams((next) => {
                    next.delete("writer");
                    next.set("page", "1");
                  })
                }
                sx={{ bgcolor: "rgba(77, 138, 208, 0.08)", fontWeight: 700 }}
              />
            ) : null}
          </Stack>
        ) : null}

        <Dialog
          open={isSearchOpen}
          onClose={closeSearchDialog}
          fullWidth
          maxWidth="sm"
          classes={{ paper: "article-search-dialog" }}
        >
          <IconButton
            className="article-search-dialog-close"
            onClick={closeSearchDialog}
            aria-label="بستن"
          >
            <CloseRoundedIcon />
          </IconButton>
          <DialogTitle className="article-search-dialog-title">
            جستجو در مقالات
          </DialogTitle>
          <DialogContent className="article-search-dialog-content">
            <Stack
              className="article-list-filters"
              mt={1}
              direction={{ xs: "column", sm: "row" }}
              alignItems="center"
              spacing={2}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  applyFiltersAndClose();
                }
              }}
            >
              <TextField
                className="article-filter-field"
                variant="filled"
                label="جستجو در مقالات"
                size="small"
                value={filters.search}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    search: event.target.value,
                  }))
                }
              />
              <TextField
                className="article-filter-field"
                variant="filled"
                label="دسته‌بندی"
                size="small"
                select
                SelectProps={{ native: true }}
                value={filters.categoryId}
                onChange={(event) =>
                  setFilters((prev) => ({
                    ...prev,
                    categoryId: event.target.value,
                  }))
                }
              >
                <option value="">همه دسته‌بندی‌ها</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </TextField>
              <TextField
                variant="filled"
                label="تعداد در هر صفحه"
                size="small"
                type="text"
                inputProps={{ inputMode: "numeric", pattern: "[0-9۰-۹]*" }}
                value={fa(query.pageSize ?? "")}
                onChange={(event) => {
                  const normalized = toEnglishDigits(event.target.value).replace(
                    /\D/g,
                    "",
                  );
                  if (!normalized) {
                    return;
                  }
                  handlePageSizeChange(Number(normalized));
                }}
              />
            </Stack>
          </DialogContent>
          <DialogActions className="article-search-dialog-actions">
            <Button
              className="article-search-dialog-cancel"
              onClick={closeSearchDialog}
            >
              انصراف
            </Button>
            <Button
              className="article-search-dialog-apply"
              variant="contained"
              onClick={applyFiltersAndClose}
            >
              اعمال
            </Button>
          </DialogActions>
        </Dialog>

        <Box className="article-preview-grid">
          {loading ? (
            <Stack alignItems="center" p={5} width="100%">
              <CircularProgress />
            </Stack>
          ) : articles.length === 0 ? (
            <Box textAlign="center" py={5} width="100%">
              <Typography variant="h6" color="text.secondary">
                مقاله‌ای برای نمایش وجود ندارد.
              </Typography>
            </Box>
          ) : (
            articles.map((article) => (
              <Card
                key={article.id}
                className="article-preview-card"
                component="article"
                sx={{
                  background:
                    "linear-gradient(180deg, rgba(255, 255, 255, 0.98), rgba(255, 255, 255, 0.88))",
                  border: "1px solid rgba(31, 43, 92, 0.10)",
                  overflow: "hidden",
                }}
              >
                <CardActionArea
                  component={Link}
                  to={`/article/${article.id}`}
                  sx={{ display: "block" }}
                >
                  {article.banner ? (
                    <Box
                      className="article-preview-banner"
                      style={{
                        backgroundImage: `linear-gradient(180deg, rgba(31,43,92,0.0), rgba(31,43,92,0.42)), url(${resolveAssetUrl(article.banner)})`,
                      }}
                    >
                      <Stack
                        className="article-preview-banner-label"
                        direction="row"
                        alignItems="center"
                        justifyContent="space-between"
                      >
                        <Box
                          component="span"
                          role={article.category?.id ? "button" : undefined}
                          tabIndex={article.category?.id ? 0 : undefined}
                          onClick={(event) => {
                            if (!article.category?.id) return;
                            // Keep the card click for opening the article,
                            // but let category click filter the list instead.
                            event.preventDefault();
                            event.stopPropagation();
                            updateSearchParams((next) => {
                              next.set(
                                "categoryId",
                                String(article.category?.id),
                              );
                              next.set("page", "1");
                            });
                          }}
                          onKeyDown={(event) => {
                            if (!article.category?.id) return;
                            if (event.key === "Enter" || event.key === " ") {
                              event.preventDefault();
                              event.stopPropagation();
                              updateSearchParams((next) => {
                                next.set(
                                  "categoryId",
                                  String(article.category?.id),
                                );
                                next.set("page", "1");
                              });
                            }
                          }}
                          style={{ display: "inline-block" }}
                        >
                          <Typography
                            variant="caption"
                            sx={{
                              cursor: article.category?.id
                                ? "pointer"
                                : "default",
                              textDecoration: article.category?.id
                                ? "underline"
                                : "none",
                              textUnderlineOffset: "3px",
                              fontWeight: 800,
                            }}
                          >
                            {fa(article.category?.name ?? "دسته‌بندی نشده")}
                          </Typography>
                        </Box>

                        {(() => {
                          const authorLabel = (
                            article.authorName ??
                            article.writer ??
                            ""
                          ).trim();
                          if (!authorLabel) return null;
                          return (
                            <Box
                              component="span"
                              role="button"
                              tabIndex={0}
                              onClick={(event) => {
                                event.preventDefault();
                                event.stopPropagation();
                                updateSearchParams((next) => {
                                  next.set("writer", authorLabel);
                                  next.set("page", "1");
                                });
                              }}
                              onKeyDown={(event) => {
                                if (
                                  event.key === "Enter" ||
                                  event.key === " "
                                ) {
                                  event.preventDefault();
                                  event.stopPropagation();
                                  updateSearchParams((next) => {
                                    next.set("writer", authorLabel);
                                    next.set("page", "1");
                                  });
                                }
                              }}
                              style={{ display: "inline-block" }}
                            >
                              <Typography
                                variant="caption"
                                sx={{
                                  cursor: "pointer",
                                  textDecoration: "underline",
                                  textUnderlineOffset: "3px",
                                  fontWeight: 700,
                                }}
                              >
                                نویسنده: {fa(authorLabel)}
                              </Typography>
                            </Box>
                          );
                        })()}
                      </Stack>
                    </Box>
                  ) : null}
                </CardActionArea>

                <CardContent>
                  <Stack spacing={1.5}>
                    <Typography
                      variant="h5"
                      sx={{
                        fontSize: "1.2rem",
                      }}
                      className="article-preview-title"
                    >
                      {fa(article.title)}
                    </Typography>
                    <Stack
                      direction="row"
                      spacing={1}
                      flexWrap="wrap"
                      alignItems="center"
                    >
                      {(article.tags ?? []).slice(0, 3).map((tag) => (
                        <Chip
                          key={tag.id}
                          size="small"
                          label={fa(tag.tagName)}
                          clickable
                          onClick={() =>
                            updateSearchParams((next) => {
                              next.set("tagName", tag.tagName);
                              next.set("page", "1");
                            })
                          }
                          sx={{
                            bgcolor: "rgba(77, 138, 208, 0.06)",
                            border: "1px solid rgba(77, 138, 208, 0.14)",
                            fontWeight: 700,
                          }}
                        />
                      ))}
                    </Stack>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      className="article-preview-abstract"
                    >
                      {fa(article.abstract)}
                    </Typography>
                  </Stack>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems="center"
                    spacing={1}
                    className="article-preview-meta"
                  >
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <AccessTime fontSize="small" />
                      <Typography variant="body2">
                        {fa(new Date(article.dateTime).toLocaleDateString("fa-IR"))}
                      </Typography>
                    </Stack>
                    <Stack direction="row" alignItems="center" spacing={1}>
                      <Visibility fontSize="small" />
                      <Typography variant="body2">
                        {fa(article.viewCount)} بازدید
                      </Typography>
                    </Stack>
                  </Stack>
                  <Box mt={2} className="article-preview-actions">
                    <Button
                      type="button"
                      variant="contained"
                      className="article-preview-cta"
                      onClick={() => navigate(`/article/${article.id}`)}
                      sx={{
                        background:
                          "linear-gradient(135deg, #1f2b5c, #4d8ad0) !important",
                        color: "#fff !important",
                      }}
                    >
                      مطالعه مقاله
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            ))
          )}
        </Box>

        {pageCount > 1 ? (
          <Stack
            direction="row"
            spacing={1}
            justifyContent="center"
            alignItems="center"
          >
            <Button
              variant="text"
              onClick={() =>
                handlePageChange(Math.max(1, (query.page ?? 1) - 1))
              }
              disabled={(query.page ?? 1) <= 1 || loading}
            >
              صفحه قبل
            </Button>
            <Typography variant="body2" color="text.secondary">
              صفحه {fa(query.page ?? 1)} از {fa(pageCount)}
            </Typography>
            <Button
              variant="text"
              onClick={() =>
                handlePageChange(Math.min(pageCount, (query.page ?? 1) + 1))
              }
              disabled={(query.page ?? 1) >= pageCount || loading}
            >
              صفحه بعد
            </Button>
          </Stack>
        ) : null}
      </Stack>
    </Box>
  );
}

export default ArticleListPage;
