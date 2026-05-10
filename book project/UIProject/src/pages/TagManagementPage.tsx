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
  FormControlLabel,
  IconButton,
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
import { useCallback, useEffect, useState } from "react";
import { createTag, fetchTags, updateTag } from "../api/article";
import type { TagDto, TagSavePayload } from "../api/article";

type TagFormState = {
  id?: number;
  tagName: string;
  isActive: boolean;
};

const defaultFormState: TagFormState = {
  tagName: "",
  isActive: true,
};

function TagManagementPage() {
  const [tags, setTags] = useState<TagDto[]>([]);
  const [loading, setLoading] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [formState, setFormState] = useState<TagFormState>(defaultFormState);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadTags = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchTags(true);
      setTags(data);
      setErrorMessage(null);
    } catch (error) {
      setErrorMessage("بارگذاری برچسب‌ها امکان‌پذیر نیست.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTags();
  }, [loadTags]);

  const openCreateDialog = () => {
    setIsEditing(false);
    setFormState(defaultFormState);
    setStatusMessage(null);
    setErrorMessage(null);
    setDialogOpen(true);
  };

  const openEditDialog = (tag: TagDto) => {
    setIsEditing(true);
    setFormState({
      id: tag.id,
      tagName: tag.tagName,
      isActive: tag.isActive,
    });
    setStatusMessage(null);
    setErrorMessage(null);
    setDialogOpen(true);
  };

  const handleFormSubmit = async () => {
    if (!formState.tagName.trim()) {
      setErrorMessage("لطفاً نام برچسب را وارد کنید.");
      return;
    }

    const payload: TagSavePayload = {
      tagName: formState.tagName.trim(),
      isActive: formState.isActive,
    };

    try {
      if (isEditing && formState.id) {
        await updateTag(formState.id, payload);
        setStatusMessage("برچسب به‌روزرسانی شد.");
      } else {
        await createTag(payload);
        setStatusMessage("برچسب جدید اضافه شد.");
      }
      setDialogOpen(false);
      loadTags();
    } catch (error) {
      setErrorMessage("در ذخیره‌سازی برچسب مشکلی پیش آمد.");
    }
  };

  const toggleStatus = async (tag: TagDto) => {
    const payload: TagSavePayload = {
      tagName: tag.tagName,
      isActive: !tag.isActive,
    };

    try {
      await updateTag(tag.id, payload);
      setStatusMessage("وضعیت برچسب به‌روزرسانی شد.");
      loadTags();
    } catch (error) {
      setErrorMessage("امکان تغییر وضعیت برچسب وجود ندارد.");
    }
  };

  return (
    <Box sx={{ width: "100%" }}>
      <Stack spacing={2}>
        <Typography variant="h4" component="h1">
          مدیریت برچسب‌های مقالات
        </Typography>

        <Card>
          <CardContent>
            <Stack direction="row" spacing={1}>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={openCreateDialog}
              >
                برچسب جدید
              </Button>
              <Typography sx={{ ml: "auto", mt: 1 }}>
                مجموع: {tags.length}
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
                  <TableCell>نام برچسب</TableCell>
                  <TableCell>وضعیت</TableCell>
                  <TableCell align="right">عملیات</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {tags.map((tag) => (
                  <TableRow key={tag.id}>
                    <TableCell>{tag.tagName}</TableCell>
                    <TableCell>{tag.isActive ? "فعال" : "غیرفعال"}</TableCell>
                    <TableCell align="right">
                      <Stack direction="row" spacing={1} justifyContent="flex-end">
                        <IconButton size="small" onClick={() => openEditDialog(tag)}>
                          <EditIcon fontSize="small" />
                        </IconButton>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => toggleStatus(tag)}
                        >
                          {tag.isActive ? "غیرفعال کن" : "فعال کن"}
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
                {!loading && tags.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      هیچ برچسبی ثبت نشده است.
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
        <DialogTitle>{isEditing ? "ویرایش برچسب" : "افزودن برچسب"}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} mt={1}>
            <TextField
              label="نام برچسب"
              fullWidth
              value={formState.tagName}
              onChange={(event) =>
                setFormState((prev) => ({ ...prev, tagName: event.target.value }))
              }
            />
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

export default TagManagementPage;
