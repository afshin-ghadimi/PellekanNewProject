import AddIcon from "@mui/icons-material/Add";
import EditIcon from "@mui/icons-material/Edit";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  FormControlLabel,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  createCategory,
  fetchCategories,
  updateCategory,
} from "../api/article";
import type { CategoryDto, CategorySavePayload } from "../api/article";

type CategoryFormState = {
  id?: number;
  name: string;
  icon: string;
  banner: string;
  parentId: number | null;
  isActive: boolean;
};

const defaultFormState: CategoryFormState = {
  name: "",
  icon: "",
  banner: "",
  parentId: null,
  isActive: true,
};

function CategoryManagementPage() {
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState<CategoryFormState>(defaultFormState);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCategories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchCategories(true);
      setCategories(data);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage("بارگذاری دسته‌بندی‌ها امکان‌پذیر نیست.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const openCreateDialog = () => {
    setIsEditing(false);
    setFormState(defaultFormState);
    setStatusMessage(null);
    setErrorMessage(null);
    setDialogOpen(true);
  };

  const openEditDialog = (category: CategoryDto) => {
    setIsEditing(true);
    setFormState({
      id: category.id,
      name: category.name,
      icon: category.icon,
      banner: category.banner,
      parentId: category.parentId ?? null,
      isActive: category.isActive,
    });
    setStatusMessage(null);
    setErrorMessage(null);
    setDialogOpen(true);
  };

  const handleFormSubmit = async () => {
    if (!formState.name.trim()) {
      setErrorMessage("لطفاً نام دسته‌بندی را وارد کنید.");
      return;
    }

    const payload: CategorySavePayload = {
      name: formState.name.trim(),
      icon: formState.icon.trim(),
      banner: formState.banner.trim(),
      parentId: formState.parentId ?? undefined,
      isActive: formState.isActive,
    };

    try {
      if (isEditing && formState.id) {
        await updateCategory(formState.id, payload);
        setStatusMessage("دسته‌بندی به‌روزرسانی شد.");
      } else {
        await createCategory(payload);
        setStatusMessage("دسته‌بندی جدید اضافه شد.");
      }
      setDialogOpen(false);
      loadCategories();
    } catch (error) {
      setErrorMessage("در ذخیره‌سازی دسته‌بندی مشکلی پیش آمد.");
    }
  };

  const toggleStatus = async (category: CategoryDto) => {
    const payload: CategorySavePayload = {
      name: category.name,
      icon: category.icon,
      banner: category.banner,
      parentId: category.parentId ?? undefined,
      isActive: !category.isActive,
    };

    try {
      await updateCategory(category.id, payload);
      setStatusMessage("وضعیت دسته‌بندی به‌روزرسانی شد.");
      loadCategories();
    } catch (error) {
      setErrorMessage("امکان تغییر وضعیت دسته‌بندی وجود ندارد.");
    }
  };

  const parentOptions = useMemo(
    () => categories.filter((category) => category.id !== formState.id),
    [categories, formState.id],
  );

  return (
    <Box sx={{ width: "100%" }}>
      <Stack spacing={2}>
        <Typography variant="h4" component="h1">
          مدیریت دسته‌بندی‌های مقالات
        </Typography>

        <Card>
          <CardContent>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={openCreateDialog}
              >
                دسته‌بندی جدید
              </Button>
              <Typography sx={{ ml: "auto", mt: 1 }}>
                مجموع: {categories.length}
              </Typography>
            </Stack>
          </CardContent>
        </Card>

        {statusMessage && <Alert severity="success">{statusMessage}</Alert>}
        {errorMessage && <Alert severity="error">{errorMessage}</Alert>}

        <Card>
          <CardContent>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>نام</TableCell>
                  <TableCell>سرگروه</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell align="right">عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {categories.map((category) => (
                  <TableRow key={category.id}>
                    <TableCell>
                      <Typography variant="subtitle2">{category.name}</Typography>
                      <Typography variant="caption" color="text.secondary">
                        آیکون: {category.icon || "—"}
                      </Typography>
                      <br />
                      <Typography variant="caption" color="text.secondary">
                        بنر: {category.banner || "—"}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      {category.parentId
                        ? categories.find((item) => item.id === category.parentId)?.name ?? "—"
                        : "ندارد"}
                    </TableCell>
                    <TableCell>
                      {category.isActive ? "فعال" : "غیرفعال"}
                    </TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <IconButton size="small" onClick={() => openEditDialog(category)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => toggleStatus(category)}
                        >
                          {category.isActive ? "غیرفعال کن" : "فعال کن"}
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
                {!loading && categories.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={4} align="center">
                      هیچ دسته‌بندی‌ای ثبت نشده است.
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
          </CardContent>
        </Card>
      </Stack>

      <Dialog open={dialogOpen} fullWidth maxWidth="sm" onClose={() => setDialogOpen(false)}>
        <DialogTitle>{isEditing ? "ویرایش دسته‌بندی" : "افزودن دسته‌بندی"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="نام"
              fullWidth
              value={formState.name}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, name: event.target.value }))
              }
            />
            <TextField
              label="آیکون"
              fullWidth
              value={formState.icon}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, icon: event.target.value }))
              }
            />
            <TextField
              label="بنر"
              fullWidth
              value={formState.banner}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, banner: event.target.value }))
              }
            />
            <FormControl fullWidth>
              <InputLabel>سرگروه</InputLabel>
              <Select<number | "">
                label="سرگروه"
                value={formState.parentId ?? ""}
                onChange={(event) =>
                  setFormState((prev) => ({
                    ...prev,
                    parentId: event.target.value === "" ? null : Number(event.target.value),
                  }))
                }
              >
                <MenuItem value="">ندارد</MenuItem>
                {parentOptions.map((category) => (
                  <MenuItem key={category.id} value={category.id}>
                    {category.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <FormControlLabel
              control={
                <Switch
                  checked={formState.isActive}
                  onChange={(event) =>
                    setFormState((prev) => ({ ...prev, isActive: event.target.checked }))
                  }
                />
              }
              label="فعال باشد"
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>انصراف</Button>
          <Button onClick={handleFormSubmit} variant="contained" startIcon={<AddIcon />}>
            ذخیره
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default CategoryManagementPage;
