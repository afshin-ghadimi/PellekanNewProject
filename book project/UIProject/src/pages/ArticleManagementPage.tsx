import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import SaveIcon from "@mui/icons-material/Save";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
  ThemeProvider,
  createTheme,
} from "@mui/material";
import type { ChangeEvent } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  fetchArticle,
  fetchArticles,
  fetchCategories,
  fetchTags,
  createArticle,
  deleteArticle,
  updateArticle,
} from "../api/article";
import type {
  ArticleAttachmentRequest,
  ArticleListQuery,
  ArticleSavePayload,
  ArticleSummaryDto,
  CategoryDto,
  TagDto,
} from "../api/article";
import CategoryOutlinedIcon from "@mui/icons-material/CategoryOutlined";
import LabelOutlinedIcon from "@mui/icons-material/LabelOutlined";
import { useNavigate } from "react-router-dom";
import OfflineTinyMCE from "../components/OfflineTinyMCE";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { API_BASE_URL } from "../api/http";

const statusLabels: Record<number, string> = {
  0: "پیش‌نویس",
  1: "منتشر شده",
};

type FilterValues = {
  search: string;
  categoryId?: number;
  tagName: string;
  status?: number;
};

type ArticleFormState = {
  id?: number;
  title: string;
  abstract: string;
  text: string;
  video: string;
  banner: string;
  writer: string;
  tag: string;
  keywords: string;
  categoryId?: number;
  status: number;
  previousArticleId?: number | null;
  tagIds: number[];
  attachments: ArticleAttachmentRequest[];
};

const defaultFormState: ArticleFormState = {
  title: "",
  abstract: "",
  text: "",
  video: "",
  banner: "",
  writer: "",
  tag: "",
  keywords: "",
  status: 1,
  categoryId: undefined,
  tagIds: [],
  attachments: [],
};

const createEmptyFormState = (): ArticleFormState => ({
  ...defaultFormState,
  tagIds: [],
  attachments: [],
});

const normalizedApiBaseUrl = API_BASE_URL.replace(/\/$/, "");
const articleImageUploadUrl = `${normalizedApiBaseUrl}/article/upload-image`;

const cardStyle = {
  bgcolor: "#FFFFFF",
  color: "#1f1f1f",
  borderRadius: 3,
  border: "1px solid rgba(0, 0, 0, 0.08)",
  boxShadow: "0 16px 40px rgba(15, 23, 42, 0.16)",
};

const dialogPaperStyle = {
  borderRadius: 3,
  bgcolor: "#FFFFFF",
  boxShadow: "0 28px 48px rgba(15, 23, 42, 0.25)",
};

function ArticleManagementPage() {
  const [articles, setArticles] = useState<ArticleSummaryDto[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [tags, setTags] = useState<TagDto[]>([]);
  const [filters, setFilters] = useState<FilterValues>({
    search: "",
    categoryId: undefined,
    tagName: "",
    status: 1,
  });
  const [query, setQuery] = useState<ArticleListQuery>({
    page: 1,
    pageSize: 10,
    status: 1,
  });
  const [loading, setLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState<ArticleFormState>(
    createEmptyFormState(),
  );
  const bannerInputRef = useRef<HTMLInputElement | null>(null);
  const [bannerUploading, setBannerUploading] = useState(false);
  const [bannerUploadError, setBannerUploadError] = useState<string | null>(
    null,
  );
  const navigate = useNavigate();

  const actionButtonSx = {
    textTransform: "none",
    borderRadius: 16,
    px: 3,
    py: 1.25,
    fontWeight: 700,
    boxShadow: "0 18px 45px rgba(9, 76, 102, 0.2)",
    background: "linear-gradient(135deg, #13457b 0%, #1fa0b9 100%)",
    color: "#fefefe",
    border: "none",
    display: "flex",
    gap: 0.75,
    "&:hover": {
      background: "linear-gradient(135deg, #0c3262 0%, #15899f 100%)",
    },
    "& .MuiButton-startIcon": {
      marginRight: -4,
      marginLeft: 8,
    },
  };

  const handleBannerFileChange = async (
    event: ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) {
      return;
    }

    const token = localStorage.getItem("auth_token");
    if (!token) {
      setBannerUploadError("ابتدا وارد شوید.");
      return;
    }

    setBannerUploading(true);
    setBannerUploadError(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(articleImageUploadUrl, {
        method: "POST",
        body: formData,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const text = await response.text();
        throw new Error(text || "بارگذاری تصویر با خطا مواجه شد.");
      }

      const data = (await response.json()) as { location?: string };
      if (typeof data?.location === "string" && data.location) {
        setFormState((prev) => ({ ...prev, banner: data.location ?? "" }));
        setBannerUploadError(null);
      } else {
        throw new Error("مسیر تصویر از سرور دریافت نشد.");
      }
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "بارگذاری بنر ممکن نشد.";
      setBannerUploadError(message);
    } finally {
      setBannerUploading(false);
    }
  };

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => setCategories([]));
    fetchTags()
      .then(setTags)
      .catch(() => setTags([]));
  }, []);

  useEffect(() => {
    let canceled = false;
    setLoading(true);
    fetchArticles(query)
      .then((payload) => {
        if (canceled) {
          return;
        }
        setArticles(payload.items ?? []);
        setTotalCount(payload.totalCount ?? 0);
        setErrorMessage(null);
      })
      .catch(() => {
        if (!canceled) {
          setArticles([]);
          setTotalCount(0);
          setErrorMessage("مشکلی در بارگذاری مقالات رخ داده است.");
        }
      })
      .finally(() => {
        if (!canceled) {
          setLoading(false);
        }
      });

    return () => {
      canceled = true;
    };
  }, [query]);

  const pageCount = useMemo(() => {
    const size = query.pageSize ?? 10;
    if (size <= 0) {
      return 1;
    }
    return Math.max(1, Math.ceil((totalCount || 0) / size));
  }, [query.pageSize, totalCount]);

  const handleFilterChange = (
    field: keyof FilterValues,
    value: string | number | undefined,
  ) => {
    setFilters((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const applyFilters = () => {
    setQuery((prev) => ({
      ...prev,
      ...filters,
      page: 1,
    }));
  };

  const handlePageChange = (newPage: number) => {
    setQuery((prev) => ({
      ...prev,
      page: newPage,
    }));
  };

  const openCreateDialog = () => {
    setIsEditing(false);
    setFormState(createEmptyFormState());
    setStatusMessage(null);
    setErrorMessage(null);
    setFormOpen(true);
  };

  const openEditDialog = async (articleId: number) => {
    try {
      const article = await fetchArticle(articleId);
      setIsEditing(true);
      setFormState({
        id: article.id,
        title: article.title,
        abstract: article.abstract,
        text: article.text,
        video: article.video,
        banner: article.banner,
        writer: article.writer,
        tag: article.tag,
        keywords: article.keywords,
        categoryId: article.category?.id,
        status: article.status,
        previousArticleId: article.relatedArticle?.id ?? null,
        tagIds: article.tags?.map((tagItem) => tagItem.id) ?? [],
        attachments:
          article.attachments?.map((attachment) => ({
            title: attachment.title,
            fileName: attachment.fileName,
          })) ?? [],
      });
      setErrorMessage(null);
      setFormOpen(true);
    } catch (error) {
      setErrorMessage("امکان بارگذاری جزئیات مقاله وجود ندارد.");
    }
  };

  const handleDelete = async (articleId: number) => {
    if (!window.confirm("آیا از حذف این مقاله مطمئن هستید؟")) {
      return;
    }

    try {
      await deleteArticle(articleId);
      setStatusMessage("مقاله با موفقیت حذف شد.");
      setQuery((prev) => ({ ...prev }));
    } catch (error) {
      setErrorMessage("امکان حذف مقاله وجود ندارد.");
    }
  };

  const handleFormSubmit = async () => {
    if (
      !formState.title ||
      !formState.abstract ||
      !formState.text ||
      !formState.categoryId
    ) {
      setErrorMessage("لطفاً عنوان، خلاصه، متن و دسته‌بندی را تکمیل کنید.");
      return;
    }

    const payload: ArticleSavePayload = {
      title: formState.title,
      abstract: formState.abstract,
      text: formState.text,
      video: formState.video,
      banner: formState.banner,
      writer: formState.writer,
      tag: formState.tag,
      keywords: formState.keywords,
      categoryId: formState.categoryId,
      status: formState.status,
      previousArticleId: formState.previousArticleId ?? undefined,
      tagIds: formState.tagIds,
      attachments: formState.attachments.filter(
        (attachment) => attachment.title && attachment.fileName,
      ),
    };

    try {
      if (isEditing && formState.id) {
        await updateArticle(formState.id, payload);
        setStatusMessage("مقاله به‌روزرسانی شد.");
      } else {
        await createArticle(payload);
        setStatusMessage("مقاله جدید ایجاد شد.");
      }
      setFormOpen(false);
      setQuery((prev) => ({ ...prev }));
    } catch (error) {
      setErrorMessage("در ذخیره‌سازی مقاله مشکلی پیش آمد.");
    }
  };

  const handleAttachmentChange = (
    index: number,
    field: keyof ArticleAttachmentRequest,
    value: string,
  ) => {
    setFormState((prev) => {
      const attachments = [...prev.attachments];
      attachments[index] = {
        ...attachments[index],
        [field]: value,
      };
      return { ...prev, attachments };
    });
  };

  const addAttachment = () => {
    setFormState((prev) => ({
      ...prev,
      attachments: [...prev.attachments, { title: "", fileName: "" }],
    }));
  };

  const removeAttachment = (index: number) => {
    setFormState((prev) => ({
      ...prev,
      attachments: prev.attachments.filter((_, idx) => idx !== index),
    }));
  };

  const articleTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: "light",
          primary: { main: "#1f1f1f" },
          secondary: { main: "#1f1f1f" },
          background: { default: "#fff", paper: "#fff" },
          text: { primary: "#1f1f1f" },
        },
        shape: { borderRadius: 12 },
        components: {
          MuiButton: {
            defaultProps: { disableElevation: true },
            styleOverrides: {
              root: {
                textTransform: "none",
                color: "#1f1f1f",
              },
              contained: {
                backgroundColor: "#f3f4f6",
                color: "#1f1f1f",
                boxShadow: "0 6px 14px rgba(15, 23, 42, 0.1)",
              },
            },
          },
          MuiTextField: {
            styleOverrides: {
              root: {
                backgroundColor: "#fff",
              },
            },
          },
        },
      }),
    [],
  );

  return (
    <ThemeProvider theme={articleTheme}>
      <Box
        className="article-management-root"
        sx={{ width: "100%", color: "#1f1f1f" }}
      >
        <Stack spacing={2}>
          <Typography
            variant="h4"
            component="h1"
            sx={{ color: "#1f1f1f", fontWeight: 700 }}
          >
            مدیریت مقالات
          </Typography>

          <Card className="article-management-card" sx={cardStyle}>
            <CardContent>
              <Stack
                className="article-management-button-row"
                direction="row"
                spacing={2}
                mb={2}
                mt={2}
              >
                <Button
                  variant="outlined"
                  onClick={openCreateDialog}
                  startIcon={<AddIcon />}
                  sx={actionButtonSx}
                >
                  مقاله جدید
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<CategoryOutlinedIcon />}
                  onClick={() => navigate("/article-categories")}
                  sx={actionButtonSx}
                >
                  دسته‌بندی‌ها
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<LabelOutlinedIcon />}
                  onClick={() => navigate("/article-tags")}
                  sx={actionButtonSx}
                >
                  برچسب‌ها
                </Button>
              </Stack>
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "repeat(4, minmax(0, 1fr))",
                  },
                }}
              >
                <Box>
                  <TextField
                    label="جستجو"
                    fullWidth
                    value={filters.search}
                    onChange={(event) =>
                      handleFilterChange("search", event.target.value)
                    }
                  />
                </Box>
                <Box>
                  <FormControl fullWidth>
                    <InputLabel>دسته‌بندی</InputLabel>
                    <Select<number | "">
                      label="دسته‌بندی"
                      value={filters.categoryId ?? ""}
                      onChange={(event) =>
                        handleFilterChange(
                          "categoryId",
                          event.target.value === ""
                            ? undefined
                            : Number(event.target.value),
                        )
                      }
                    >
                      <MenuItem value="">همه</MenuItem>
                      {categories.map((category) => (
                        <MenuItem key={category.id} value={category.id}>
                          {category.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Box>
                <Box>
                  <FormControl fullWidth>
                    <InputLabel>وضعیت</InputLabel>
                    <Select<number | "">
                      label="وضعیت"
                      value={filters.status ?? ""}
                      onChange={(event) =>
                        handleFilterChange(
                          "status",
                          event.target.value === ""
                            ? undefined
                            : Number(event.target.value),
                        )
                      }
                    >
                      <MenuItem value="">همه</MenuItem>
                      <MenuItem value={1}>منتشر شده</MenuItem>
                      <MenuItem value={0}>پیش‌نویس</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
                <Box>
                  <TextField
                    label="برچسب"
                    fullWidth
                    value={filters.tagName}
                    onChange={(event) =>
                      handleFilterChange("tagName", event.target.value)
                    }
                  />
                </Box>
              </Box>
              <Stack direction="row" spacing={1} mt={2}>
                <Button
                  variant="contained"
                  onClick={applyFilters}
                  sx={actionButtonSx}
                >
                  اعمال فیلتر
                </Button>

                <Typography sx={{ ml: "auto", mt: 1 }}>
                  مجموع: {totalCount}
                  {query.page && ` · صفحه ${query.page}`}
                </Typography>
              </Stack>
            </CardContent>
          </Card>

          {statusMessage && <Alert severity="success">{statusMessage}</Alert>}
          {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

          <Card className="article-management-card" sx={cardStyle}>
            <CardContent>
              <Table
                size="small"
                sx={{
                  borderSpacing: 0,
                  borderCollapse: "separate",
                  backgroundColor: "#fff",
                }}
                className="article-management-table"
              >
                <TableHead>
                  <TableRow>
                    <TableCell>عنوان</TableCell>
                    <TableCell>دسته‌بندی</TableCell>
                    <TableCell>برچسب‌ها</TableCell>
                    <TableCell>وضعیت</TableCell>
                    <TableCell>بازدید</TableCell>
                    <TableCell>عملیات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {articles.map((article) => (
                    <TableRow key={article.id}>
                      <TableCell>
                        <Typography variant="subtitle2">
                          {article.title}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(article.dateTime).toLocaleDateString(
                            "fa-IR",
                          )}
                        </Typography>
                      </TableCell>
                      <TableCell>{article.category?.name ?? "—"}</TableCell>
                      <TableCell>
                        {(article.tags ?? []).map((tag) => (
                          <Chip
                            key={tag.id}
                            label={tag.tagName}
                            size="small"
                            sx={{ mr: 0.5 }}
                          />
                        ))}
                      </TableCell>
                      <TableCell>
                        {statusLabels[article.status] ?? "—"}
                      </TableCell>
                      <TableCell>{article.viewCount}</TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={1}>
                          <IconButton
                            size="small"
                            onClick={() => openEditDialog(article.id)}
                          >
                            <EditIcon fontSize="small" />
                          </IconButton>
                          <IconButton
                            size="small"
                            onClick={() => handleDelete(article.id)}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  ))}
                  {articles.length === 0 && !loading && (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        مقاله‌ای یافت نشد.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
              {loading && (
                <Stack alignItems="center" mt={2}>
                  <CircularProgress size={24} />
                </Stack>
              )}
              <Stack direction="row" spacing={1} mt={2}>
                <Button
                  size="small"
                  disabled={loading || (query.page ?? 1) <= 1}
                  onClick={() => handlePageChange((query.page ?? 1) - 1)}
                >
                  صفحه قبل
                </Button>
                <Button
                  size="small"
                  disabled={loading || pageCount <= (query.page ?? 1)}
                  onClick={() => handlePageChange((query.page ?? 1) + 1)}
                >
                  صفحه بعد
                </Button>
              </Stack>
            </CardContent>
          </Card>
        </Stack>

        <Dialog
          open={formOpen}
          fullWidth
          maxWidth="md"
          onClose={() => setFormOpen(false)}
          className="article-management-dialog"
          PaperProps={{ sx: dialogPaperStyle }}
          BackdropProps={{
            sx: {
              backgroundColor: "rgba(15, 23, 42, 0.35)",
              backdropFilter: "blur(2px)",
            },
          }}
        >
          <DialogTitle>
            {isEditing ? "ویرایش مقاله" : "ایجاد مقاله"}
          </DialogTitle>
          <DialogContent>
            <Stack spacing={2} mt={1}>
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: { xs: "1fr", md: "1fr" },
                }}
              >
                <TextField
                  label="عنوان"
                  fullWidth
                  value={formState.title}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      title: event.target.value,
                    }))
                  }
                />
                <TextField
                  label="نویسنده"
                  fullWidth
                  value={formState.writer}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      writer: event.target.value,
                    }))
                  }
                />
              </Box>
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "repeat(3, minmax(0, 1fr))",
                  },
                }}
              >
                <TextField
                  label="ویدیو"
                  fullWidth
                  value={formState.video}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      video: event.target.value,
                    }))
                  }
                />
                <Box>
                  <TextField
                    label="بنر"
                    fullWidth
                    value={formState.banner}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        banner: event.target.value,
                      }))
                    }
                  />
                  <input
                    ref={bannerInputRef}
                    type="file"
                    accept="image/*"
                    style={{ display: "none" }}
                    onChange={handleBannerFileChange}
                  />
                  <Box
                    sx={{
                      display: "flex",
                      gap: 1,
                      alignItems: "center",
                      mt: 1,
                    }}
                  >
                    <Button
                      size="small"
                      startIcon={<UploadFileIcon />}
                      variant="outlined"
                      onClick={() => bannerInputRef.current?.click()}
                      disabled={bannerUploading}
                    >
                      {bannerUploading ? "در حال بارگذاری..." : "بارگذاری بنر"}
                    </Button>
                    {bannerUploadError && (
                      <Typography variant="body2" color="error">
                        {bannerUploadError}
                      </Typography>
                    )}
                  </Box>
                </Box>
                <TextField
                  label="تگ اصلی"
                  fullWidth
                  value={formState.tag}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      tag: event.target.value,
                    }))
                  }
                />
              </Box>
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "repeat(2, minmax(0, 1fr))",
                  },
                }}
              >
                <TextField
                  label="کلمات کلیدی"
                  fullWidth
                  value={formState.keywords}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      keywords: event.target.value,
                    }))
                  }
                />
                <FormControl fullWidth>
                  <InputLabel>دسته‌بندی</InputLabel>
                  <Select<number | "">
                    label="دسته‌بندی"
                    value={formState.categoryId ?? ""}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        categoryId:
                          event.target.value === ""
                            ? undefined
                            : Number(event.target.value),
                      }))
                    }
                  >
                    <MenuItem value="">انتخاب کنید</MenuItem>
                    {categories.map((category) => (
                      <MenuItem key={category.id} value={category.id}>
                        {category.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "repeat(2, minmax(0, 1fr))",
                  },
                }}
              >
                <FormControl fullWidth>
                  <InputLabel>وضعیت</InputLabel>
                  <Select
                    label="وضعیت"
                    value={formState.status}
                    onChange={(event) =>
                      setFormState((prev) => ({
                        ...prev,
                        status: Number(event.target.value),
                      }))
                    }
                  >
                    <MenuItem value={1}>منتشر شده</MenuItem>
                    <MenuItem value={0}>پیش‌نویس</MenuItem>
                  </Select>
                </FormControl>
                <TextField
                  label="مقاله مرتبط"
                  type="number"
                  fullWidth
                  value={formState.previousArticleId ?? ""}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      previousArticleId:
                        event.target.value === ""
                          ? null
                          : Number(event.target.value),
                    }))
                  }
                />
              </Box>
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "repeat(2, minmax(0, 1fr))",
                  },
                }}
              >
                <Autocomplete
                  multiple
                  options={tags}
                  freeSolo={false}
                  getOptionLabel={(option) => option.tagName}
                  value={tags.filter((tag) =>
                    formState.tagIds.includes(tag.id),
                  )}
                  onChange={(_, values) =>
                    setFormState((prev) => ({
                      ...prev,
                      tagIds: values.map((tag) => tag.id),
                    }))
                  }
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      label="برچسب‌ها"
                      placeholder="انتخاب برچسب"
                    />
                  )}
                  sx={{ gridColumn: "span 2" }}
                />
              </Box>
              <Box
                sx={{
                  display: "grid",
                  gap: 2,
                  gridTemplateColumns: {
                    xs: "1fr",
                    md: "repeat(2, minmax(0, 1fr))",
                  },
                }}
              >
                <TextField
                  label="خلاصه"
                  fullWidth
                  multiline
                  minRows={2}
                  value={formState.abstract}
                  onChange={(event) =>
                    setFormState((prev) => ({
                      ...prev,
                      abstract: event.target.value,
                    }))
                  }
                />
              </Box>
              <OfflineTinyMCE
                label="متن"
                placeholder="متن مقاله را با ابزار HTML بنویسید"
                value={formState.text}
                onChange={(value) =>
                  setFormState((prev) => ({ ...prev, text: value }))
                }
              />
              <Divider />
              <Typography variant="subtitle1">پیوست‌ها</Typography>
              <Stack spacing={1}>
                {formState.attachments.map((attachment, index) => (
                  <Box
                    key={`${attachment.title}-${index}`}
                    sx={{
                      display: "grid",
                      gap: 1,
                      gridTemplateColumns: {
                        xs: "1fr",
                        md: "repeat(3, minmax(0, 1fr))",
                      },
                      alignItems: "center",
                    }}
                  >
                    <TextField
                      label="عنوان"
                      fullWidth
                      value={attachment.title}
                      onChange={(event) =>
                        handleAttachmentChange(
                          index,
                          "title",
                          event.target.value,
                        )
                      }
                    />
                    <TextField
                      label="نام فایل"
                      fullWidth
                      value={attachment.fileName}
                      onChange={(event) =>
                        handleAttachmentChange(
                          index,
                          "fileName",
                          event.target.value,
                        )
                      }
                    />
                    <Box sx={{ textAlign: { xs: "right", md: "initial" } }}>
                      <IconButton onClick={() => removeAttachment(index)}>
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>
                ))}
                <Button onClick={addAttachment} startIcon={<AddIcon />}>
                  افزودن پیوست
                </Button>
              </Stack>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFormOpen(false)}>انصراف</Button>
            <Button
              onClick={handleFormSubmit}
              variant="contained"
              startIcon={<SaveIcon />}
            >
              ذخیره
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </ThemeProvider>
  );
}

export default ArticleManagementPage;
