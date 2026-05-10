import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import EastRoundedIcon from "@mui/icons-material/EastRounded";
import {
  getByUserIdAfterLogin,
  getRegisterCities,
  getRegisterGrades,
  getRegisterStates,
  type RegisterCityItem,
  type RegisterGradeItem,
  type RegisterStateItem,
} from "../api/auth";
import { changePassword, updateProfileByUserId } from "../api/profile";
import { clearAuthStorage } from "../utils/token";
import { toEnglishDigits } from "../utils/number";
import { safeMessage } from "../utils/message";

type ProfilePageProps = {
  onLogout?: () => void;
};

function ProfilePage({ onLogout }: ProfilePageProps) {
  const navigate = useNavigate();
  const [userId, setUserId] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  const [nationalCode, setNationalCode] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [gradeId, setGradeId] = useState("");
  const [stateId, setStateId] = useState("");
  const [cityId, setCityId] = useState("");
  const [avatarUrl] = useState("");
  const [states, setStates] = useState<RegisterStateItem[]>([]);
  const [cities, setCities] = useState<RegisterCityItem[]>([]);
  const [grades, setGrades] = useState<RegisterGradeItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [isLogoutConfirmOpen, setIsLogoutConfirmOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [profileStatusMessage, setProfileStatusMessage] = useState<string | null>(null);
  const [passwordStatusMessage, setPasswordStatusMessage] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const handleStateChange = async (value: string) => {
    setStateId(value);
    setCityId("");

    const numericStateId = Number.parseInt(value, 10);
    if (!Number.isFinite(numericStateId) || numericStateId <= 0) {
      setCities([]);
      return;
    }

    try {
      const cityList = await getRegisterCities(numericStateId);
      setCities(cityList);
      if (cityList.length > 0) {
        setCityId(String(cityList[0].id));
      }
    } catch {
      setCities([]);
    }
  };

  useEffect(() => {
    const loadProfile = async () => {
      setIsLoading(true);
      setProfileStatusMessage(null);
      try {
        const [studentPayload, gradeList, stateList] = await Promise.all([
          getByUserIdAfterLogin(),
          getRegisterGrades(),
          getRegisterStates(),
        ]);

        setGrades([...gradeList].sort((a, b) => b.id - a.id));
        setStates(stateList);

        const data = (studentPayload?.data ?? studentPayload?.Data) as Record<string, any> | undefined;
        const resolvedUserId = String(data?.userId ?? data?.UserId ?? "");
        const resolvedMobile = String(data?.user?.phoneNumber ?? data?.User?.PhoneNumber ?? "");
        const resolvedNationalCode = String(data?.nationalCode ?? data?.NationalCode ?? "");
        const resolvedFirstName = String(data?.name ?? data?.Name ?? "");
        const resolvedLastName = String(data?.family ?? data?.Family ?? "");
        const resolvedGradeId = Number.parseInt(String(data?.gradeId ?? data?.GradeId ?? ""), 10);
        const resolvedStateId = Number.parseInt(
          String(
            data?.city?.stateId ??
            data?.City?.StateId ??
            data?.city?.state?.id ??
            data?.City?.State?.Id ??
            "",
          ),
          10,
        );
        const resolvedCityId = Number.parseInt(String(data?.cityId ?? data?.CityId ?? ""), 10);

        setUserId(resolvedUserId);
        setMobileNumber(resolvedMobile || "");
        setNationalCode(resolvedNationalCode || "");
        setFirstName(resolvedFirstName || "");
        setLastName(resolvedLastName || "");

        if (Number.isFinite(resolvedGradeId) && resolvedGradeId > 0) {
          setGradeId(String(resolvedGradeId));
        }

        if (Number.isFinite(resolvedStateId) && resolvedStateId > 0) {
          setStateId(String(resolvedStateId));
          const cityList = await getRegisterCities(resolvedStateId);
          setCities(cityList);

          if (Number.isFinite(resolvedCityId) && resolvedCityId > 0) {
            setCityId(String(resolvedCityId));
          } else if (cityList.length > 0) {
            setCityId(String(cityList[0].id));
          }
        }
      } catch (error) {
        console.error("خطا در دریافت اطلاعات پروفایل", error);
        setProfileStatusMessage("دریافت اطلاعات پروفایل ناموفق بود.");
      } finally {
        setIsLoading(false);
      }
    };

    void loadProfile();
  }, []);

  const handleSave = async () => {
    if (!userId) {
      setProfileStatusMessage("شناسه کاربر یافت نشد.");
      return;
    }

    setIsSaving(true);
    setProfileStatusMessage(null);
    try {
      const parsedGradeId = Number.parseInt(gradeId, 10);
      const parsedCityId = Number.parseInt(cityId, 10);

      await updateProfileByUserId(userId, {
        mobileNumber: mobileNumber.trim(),
        nationalCode: nationalCode.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        gradeId: Number.isFinite(parsedGradeId) && parsedGradeId > 0 ? parsedGradeId : undefined,
        cityId: Number.isFinite(parsedCityId) && parsedCityId > 0 ? parsedCityId : undefined,
      });

      if (Number.isFinite(parsedGradeId) && parsedGradeId > 0) {
        localStorage.setItem("grade_id", String(parsedGradeId));
        localStorage.setItem("gradeId", String(parsedGradeId));
      }

      setProfileStatusMessage("تغییرات با موفقیت ذخیره شد.");
      navigate("/home", { replace: true });
    } catch (error) {
      console.error("خطا در بروزرسانی پروفایل", error);
      setProfileStatusMessage("ذخیره تغییرات ناموفق بود.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword || !confirmNewPassword) {
      setPasswordStatusMessage("لطفاً تمام فیلدهای رمز عبور را تکمیل کن.");
      return;
    }

    const normalizedNewPassword = toEnglishDigits(newPassword);
    const normalizedConfirmPassword = toEnglishDigits(confirmNewPassword);

    if (normalizedNewPassword.length < 6) {
      setPasswordStatusMessage("رمز عبور باید حداقل ۶ کاراکتر باشد.");
      return;
    }

    if (normalizedNewPassword !== normalizedConfirmPassword) {
      setPasswordStatusMessage("رمز جدید و تکرار آن یکسان نیست.");
      return;
    }

    setIsChangingPassword(true);
    setPasswordStatusMessage(null);
    try {
      await changePassword({
        newPassword: normalizedNewPassword,
        confirmNewPassword: normalizedConfirmPassword,
      });

      setIsPasswordDialogOpen(false);
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordStatusMessage(null);
      setProfileStatusMessage("رمز عبور با موفقیت تغییر کرد.");
    } catch (error: any) {
      console.error("خطا در تغییر رمز عبور", error);
      const message = safeMessage(
        error?.response?.data?.message ?? error?.response?.data?.Message,
        "تغییر رمز عبور ناموفق بود.",
      );
      setPasswordStatusMessage(message);
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleOpenLogoutConfirm = () => {
    setIsLogoutConfirmOpen(true);
  };

  const handleOpenPasswordDialog = () => {
    setNewPassword("");
    setConfirmNewPassword("");
    setPasswordStatusMessage(null);
    setIsPasswordDialogOpen(true);
  };

  const handleClosePasswordDialog = () => {
    if (isChangingPassword) {
      return;
    }
    setIsPasswordDialogOpen(false);
  };

  const handleCloseLogoutConfirm = () => {
    setIsLogoutConfirmOpen(false);
  };

  const handleConfirmLogout = () => {
    clearAuthStorage();
    onLogout?.();
    navigate("/login", { replace: true });
  };

  return (
    <Box className="profile-page">
      <Paper className="day-card profile-card" elevation={0}>
        <Box className="profile-title-row">
          <IconButton
            className="profile-back-btn"
            onClick={() => navigate(-1)}
            aria-label="بازگشت"
          >
            <EastRoundedIcon />
          </IconButton>
          <Typography className="profile-title">پروفایل کاربری</Typography>
        </Box>
        <Typography className="profile-subtitle">
          اطلاعات فردی خودت رو ویرایش کن
        </Typography>
        {isLoading ? (
          <Typography className="profile-subtitle">در حال دریافت اطلاعات...</Typography>
        ) : null}
        {profileStatusMessage ? (
          <Typography className="profile-subtitle">{profileStatusMessage}</Typography>
        ) : null}

        <Stack
          className="profile-avatar-wrap"
          spacing={1.1}
          alignItems="center"
        >
          <Avatar src={avatarUrl} className="profile-avatar" />
        </Stack>

        <Box className="profile-form-grid">
          <TextField
            label="شماره موبایل"
            value={mobileNumber}
            onChange={(event) => setMobileNumber(event.target.value)}
            size="small"
            className="profile-input"
            inputProps={{ inputMode: "numeric", maxLength: 11 }}
          />
          <TextField
            label="کد ملی"
            value={nationalCode}
            onChange={(event) => setNationalCode(event.target.value)}
            size="small"
            className="profile-input"
            inputProps={{ inputMode: "numeric", maxLength: 10 }}
          />
          <TextField
            label="نام"
            value={firstName}
            onChange={(event) => setFirstName(event.target.value)}
            size="small"
            className="profile-input"
          />
          <TextField
            label="نام خانوادگی"
            value={lastName}
            onChange={(event) => setLastName(event.target.value)}
            size="small"
            className="profile-input"
          />
          <TextField
            select
            label="استان"
            value={stateId}
            onChange={(event) => {
              void handleStateChange(event.target.value);
            }}
            size="small"
            className="profile-input"
          >
            {states.map((item) => (
              <MenuItem key={item.id} value={String(item.id)}>
                {item.title}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="شهر"
            value={cityId}
            onChange={(event) => setCityId(event.target.value)}
            size="small"
            className="profile-input"
          >
            {cities.map((item) => (
              <MenuItem key={item.id} value={String(item.id)}>
                {item.title}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            select
            label="پایه"
            value={gradeId}
            onChange={(event) => setGradeId(event.target.value)}
            size="small"
            className="profile-input"
          >
            {grades.map((item) => (
              <MenuItem key={item.id} value={String(item.id)}>
                {item.title}
              </MenuItem>
            ))}
          </TextField>
        </Box>

        <Button
          className="profile-save-btn"
          onClick={handleSave}
          disabled={isLoading || isSaving || isChangingPassword}
        >
          {isSaving ? "در حال ذخیره..." : "ذخیره تغییرات"}
        </Button>

        <Box className="profile-password-section">
          <Button
            className="profile-password-btn"
            onClick={handleOpenPasswordDialog}
            disabled={isLoading || isSaving || isChangingPassword}
          >
            تغییر رمز عبور
          </Button>
        </Box>

        <Button
          className="profile-logout-btn"
          onClick={handleOpenLogoutConfirm}
          disabled={isSaving || isChangingPassword}
        >
          خروج از حساب کاربری
        </Button>
      </Paper>

      <Dialog
        open={isLogoutConfirmOpen}
        onClose={handleCloseLogoutConfirm}
        fullWidth
        maxWidth="xs"
        classes={{ paper: "answer-sheet-dialog" }}
      >
        <DialogTitle className="answer-sheet-dialog-title">
          خروج از حساب
        </DialogTitle>
        <DialogContent className="answer-sheet-dialog-content">
          <Typography className="answer-sheet-dialog-text">
            آیا مطمئن هستی می‌خواهی از حساب کاربری خارج شوی؟
          </Typography>
        </DialogContent>
        <DialogActions className="answer-sheet-dialog-actions">
          <Button
            type="button"
            className="answer-sheet-dialog-cancel"
            onClick={handleCloseLogoutConfirm}
          >
            انصراف
          </Button>
          <Button
            type="button"
            className="answer-sheet-dialog-confirm"
            onClick={handleConfirmLogout}
          >
            خروج
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={isPasswordDialogOpen}
        onClose={handleClosePasswordDialog}
        fullWidth
        maxWidth="xs"
        classes={{ paper: "answer-sheet-dialog" }}
      >
        <DialogTitle className="answer-sheet-dialog-title">
          تغییر رمز عبور
        </DialogTitle>
        <DialogContent className="answer-sheet-dialog-content">
          <Box className="profile-form-grid profile-password-grid">
            <TextField
              type="password"
              label="رمز عبور جدید"
              value={newPassword}
              onChange={(event) => setNewPassword(toEnglishDigits(event.target.value))}
              size="small"
              className="profile-input"
            />
            <TextField
              type="password"
              label="تکرار رمز عبور جدید"
              value={confirmNewPassword}
              onChange={(event) => setConfirmNewPassword(toEnglishDigits(event.target.value))}
              size="small"
              className="profile-input"
            />
          </Box>
          {passwordStatusMessage ? (
            <Typography className="answer-sheet-dialog-text">{passwordStatusMessage}</Typography>
          ) : null}
        </DialogContent>
        <DialogActions className="answer-sheet-dialog-actions">
          <Button
            type="button"
            className="answer-sheet-dialog-cancel"
            onClick={handleClosePasswordDialog}
            disabled={isChangingPassword}
          >
            انصراف
          </Button>
          <Button
            type="button"
            className="answer-sheet-dialog-confirm"
            onClick={handleChangePassword}
            disabled={isChangingPassword || isLoading || isSaving}
          >
            {isChangingPassword ? "در حال تغییر..." : "ثبت رمز جدید"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default ProfilePage;
