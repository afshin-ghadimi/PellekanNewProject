import { useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Container,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from "@mui/material";
import PhoneIphoneRoundedIcon from "@mui/icons-material/PhoneIphoneRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import SmsRoundedIcon from "@mui/icons-material/SmsRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import { useNavigate } from "react-router-dom";
import {
  getByUserIdAfterLogin,
  loginOtpCreate,
  loginOtpVerify,
  loginWithPassword,
} from "../api/auth";
import { createSupportTicket } from "../api/support";
import { clearAuthStorage } from "../utils/token";
import { toEnglishDigits } from "../utils/number";
import { safeMessage } from "../utils/message";
import {
  getProgramBrandSuffix,
  getStoredGradeId,
} from "../utils/program-labels";

type LoginPageProps = {
  onLogin: () => void;
};

function LoginPage({ onLogin }: LoginPageProps) {
  const [tabIndex, setTabIndex] = useState(0);
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [otpMobile, setOtpMobile] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [userNameOrEmail, setUserNameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [isSupportOpen, setIsSupportOpen] = useState(false);
  const [supportSubmitting, setSupportSubmitting] = useState(false);
  const [supportSuccess, setSupportSuccess] = useState<string | null>(null);
  const [supportError, setSupportError] = useState<string | null>(null);
  const [supportForm, setSupportForm] = useState({
    fullName: "",
    mobile: "",
    grade: "",
    issueType: "",
    description: "",
    status: "pending",
  });
  const [supportTickets, setSupportTickets] = useState<
    Array<{
      fullName: string;
      mobile: string;
      grade: string;
      issueType: string;
      description: string;
      status: string;
    }>
  >([]);
  const gradeId = getStoredGradeId();
  const brandSuffix = getProgramBrandSuffix(gradeId);
  const navigate = useNavigate();
  const isOtpDisabled = false;

  const handleLoginSuccess = () => {
    onLogin();
    navigate("/home", { replace: true });
  };

  const getApiErrorMessage = (error: unknown, fallback: string) => {
    const responseData = (error as { response?: { data?: unknown } })?.response
      ?.data as
      | {
          message?: string;
          Message?: string;
        }
      | undefined;

    const rawMessage = responseData?.message ?? responseData?.Message;
    return safeMessage(rawMessage, fallback);
  };

  const switchToOtpTab = () => {
    setTabIndex(1);
    setOtpSent(false);
    setLoginError(null);
  };

  const callStudentSyncAfterLogin = async (): Promise<boolean> => {
    try {
      const payload = await getByUserIdAfterLogin();
      const data = payload?.data ?? payload?.Data;
      if (!data) {
        return false;
      }
      const rawGradeId =
        data?.gradeId ??
        data?.GradeId ??
        data?.grade?.id ??
        data?.grade?.Id ??
        data?.Grade?.id ??
        data?.Grade?.Id;

      const gradeId =
        typeof rawGradeId === "number"
          ? rawGradeId
          : Number.parseInt(String(rawGradeId ?? ""), 10);

      if (Number.isFinite(gradeId)) {
        localStorage.setItem("grade_id", String(gradeId));
        localStorage.setItem("gradeId", String(gradeId));
      }
      return true;
    } catch (error) {
      // Login should not be blocked if student sync API fails.
      console.error("خطا در دریافت اطلاعات کاربر پس از ورود", error);
      return true;
    }
  };

  const handlePasswordLogin = async () => {
    if (!userNameOrEmail.trim() || !password.trim()) {
      setLoginError("شماره موبایل/ایمیل و رمز عبور الزامی است.");
      return;
    }

    const normalizedPassword = toEnglishDigits(password);

    setLoginError(null);
    setIsSubmitting(true);

    try {
      const payload = await loginWithPassword({
        userNameOrEmail: userNameOrEmail.trim(),
        password: normalizedPassword,
      });

      const accessToken =
        payload?.accessToken ??
        payload?.AccessToken ??
        payload?.token ??
        payload?.Token;

      if (!accessToken) {
        setLoginError("توکن ورود از سرور دریافت نشد.");
        return;
      }

      localStorage.setItem("auth_token", accessToken);
      await callStudentSyncAfterLogin();
      handleLoginSuccess();
    } catch (error) {
      setLoginError(
        getApiErrorMessage(error, "ورود ناموفق بود. اطلاعات را بررسی کنید."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpCreate = async () => {
    if (!otpMobile.trim()) {
      setLoginError("شماره موبایل را وارد کنید.");
      return;
    }

    setLoginError(null);
    setIsSubmitting(true);

    try {
      const payload = await loginOtpCreate({
        mobile: otpMobile.trim(),
      });
      const status = payload?.status ?? payload?.Status;

      if (typeof status === "number" && status >= 400) {
        const message = safeMessage(
          payload?.message ?? payload?.Message,
          "ارسال کد تایید ناموفق بود.",
        );
        setLoginError(message);
        return;
      }

      setOtpSent(true);
    } catch (error) {
      setLoginError(getApiErrorMessage(error, "ارسال کد تایید ناموفق بود."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOtpVerify = async () => {
    if (!otpMobile.trim() || !otpCode.trim()) {
      setLoginError("شماره موبایل و کد تایید الزامی است.");
      return;
    }

    setLoginError(null);
    setIsSubmitting(true);

    try {
      const payload = await loginOtpVerify({
        mobile: otpMobile.trim(),
        code: otpCode.trim(),
      });
      const status = payload?.status ?? payload?.Status;
      const data = payload?.data ?? payload?.Data;
      const jwtToken =
        data?.jwtToken ??
        data?.JWTToken ??
        data?.token ??
        data?.Token;

      if ((typeof status === "number" && status >= 400) || !jwtToken) {
        const message = safeMessage(
          payload?.message ?? payload?.Message,
          "کد تایید معتبر نیست.",
        );
        setLoginError(message);
        return;
      }

      localStorage.setItem("auth_token", jwtToken);
      const hasStudentProfile = await callStudentSyncAfterLogin();
      if (!hasStudentProfile) {
        clearAuthStorage();
        localStorage.setItem("register_locked_phone", otpMobile.trim());
        localStorage.setItem("register_from_otp", "1");
        navigate("/register", { replace: true });
        return;
      }
      handleLoginSuccess();
    } catch (error) {
      setLoginError(getApiErrorMessage(error, "کد تایید معتبر نیست."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box className="login-root" dir="rtl">
      <Container maxWidth="sm" className="login-container">
        <Box className="login-layout">
          <Paper className="login-card" elevation={0}>
            <Stack spacing={3.2}>
              <Box>
                <Typography variant="overline" className="brand-overline">
                  {`پلکان ${brandSuffix}`}
                </Typography>
                <Typography variant="h4" className="card-title">
                  ورود
                </Typography>
                <Typography variant="body1" className="card-subtitle" />
              </Box>

              <Tabs
                value={tabIndex}
                onChange={(_, value) => {
                  setTabIndex(value);
                  setOtpSent(false);
                  setLoginError(null);
                }}
                variant="fullWidth"
                className="login-tabs"
              >
                <Tab label="ورود با رمز" />
                <Tab label="ورود با موبایل (OTP)" />
              </Tabs>

              {tabIndex === 0 ? (
                <Stack spacing={2.2}>
                  {loginError && <Alert severity="error">{loginError}</Alert>}
                  {loginError ? (
                    <Box className="login-help-card">
                      <Box className="login-help-text">
                        <SmsRoundedIcon fontSize="small" />
                        <Typography variant="body2" component="span">
                          اگر رمز عبور را فراموش کرده‌اید،{" "}
                          <Button
                            size="small"
                            color="secondary"
                            onClick={switchToOtpTab}
                            className="login-help-link"
                          >
                            با شماره موبایل وارد شوید
                          </Button>
                          .
                        </Typography>
                      </Box>
                    </Box>
                  ) : null}
                  <TextField
                    label="شماره موبایل یا ایمیل"
                    fullWidth
                    variant="standard"
                    value={userNameOrEmail}
                    onChange={(event) =>
                      setUserNameOrEmail(toEnglishDigits(event.target.value))
                    }
                    InputLabelProps={{ className: "login-label" }}
                    InputProps={{
                      className: "login-input",
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneIphoneRoundedIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                  <TextField
                    label="رمز عبور"
                    type={showPassword ? "text" : "password"}
                    fullWidth
                    variant="standard"
                    value={password}
                    onChange={(event) =>
                      setPassword(toEnglishDigits(event.target.value))
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        void handlePasswordLogin();
                      }
                    }}
                    InputLabelProps={{ className: "login-label" }}
                    InputProps={{
                      className: "login-input",
                      startAdornment: (
                        <InputAdornment position="start">
                          <LockRoundedIcon />
                        </InputAdornment>
                      ),
                      endAdornment: (
                        <InputAdornment position="end">
                          <IconButton
                            onClick={() =>
                              setShowPassword((prev) => !prev)
                            }
                            edge="end"
                            aria-label="toggle password visibility"
                          >
                            {showPassword ? (
                              <VisibilityOffRoundedIcon />
                            ) : (
                              <VisibilityRoundedIcon />
                            )}
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                  <FormControlLabel
                    control={<Checkbox />}
                    label="مرا به خاطر بسپار"
                  />
                  <Button
                    size="large"
                    variant="contained"
                    className="primary-button"
                    disabled={isSubmitting}
                    onClick={() => {
                      void handlePasswordLogin();
                    }}
                  >
                    {isSubmitting ? "در حال ورود..." : "ورود به حساب"}
                  </Button>
                </Stack>
              ) : (
                <Stack spacing={2.2}>
                  {isOtpDisabled ? (
                    <Alert severity="warning" className="otp-alert-warning">
                      به علت اختلال در ارسال پیامک، ورود با کد یکبار مصرف فعلاً
                      فعال نیست.
                    </Alert>
                  ) : null}
                  {loginError && <Alert severity="error">{loginError}</Alert>}
                  <TextField
                    label="شماره موبایل"
                    placeholder="مثلاً 0912XXXXXXX"
                    fullWidth
                    value={otpMobile}
                    onChange={(event) =>
                      setOtpMobile(toEnglishDigits(event.target.value))
                    }
                    variant="standard"
                    InputLabelProps={{ className: "login-label" }}
                    InputProps={{
                      className: "login-input",
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneIphoneRoundedIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                  {otpSent && (
                    <TextField
                      label="کد تایید"
                      placeholder="------"
                      fullWidth
                      value={otpCode}
                      onChange={(event) =>
                        setOtpCode(toEnglishDigits(event.target.value))
                      }
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          void handleOtpVerify();
                        }
                      }}
                      inputProps={{ maxLength: 6 }}
                      variant="standard"
                      InputLabelProps={{ className: "login-label" }}
                      InputProps={{
                        className: "login-input",
                        startAdornment: (
                          <InputAdornment position="start">
                            <SmsRoundedIcon />
                          </InputAdornment>
                        ),
                      }}
                    />
                  )}
                  <Button
                    size="large"
                    variant="contained"
                    className="primary-button"
                    disabled={isSubmitting || isOtpDisabled}
                    onClick={() => {
                      if (otpSent) {
                        void handleOtpVerify();
                      } else {
                        void handleOtpCreate();
                      }
                    }}
                  >
                    {isSubmitting
                      ? "در حال پردازش..."
                      : otpSent
                        ? "تایید و ورود"
                        : "ارسال کد تایید"}
                  </Button>
                  {otpSent && (
                    <Button
                      variant="text"
                      color="secondary"
                      disabled={isSubmitting || isOtpDisabled}
                      onClick={() => {
                        void handleOtpCreate();
                      }}
                    >
                      کد را دریافت نکردید؟ ارسال مجدد
                    </Button>
                  )}
                </Stack>
              )}

              <Divider />
              <Button
                variant="text"
                color="secondary"
                className="login-register-link"
                onClick={() => navigate("/register")}
              >
                <span className="login-register-text">حساب ندارید؟</span>
                <span className="login-register-action">ثبت‌نام</span>
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Container>

      <Dialog
        open={isSupportOpen}
        onClose={() => {
          if (!supportSubmitting) setIsSupportOpen(false);
        }}
        fullWidth
        maxWidth="sm"
        classes={{ paper: "support-dialog answer-sheet-dialog" }}
      >
        <DialogTitle className="support-dialog-title">ثبت تیکت پشتیبانی</DialogTitle>
        <DialogContent className="support-dialog-content">
          <Stack spacing={2.2}>
            {supportError ? <Alert severity="error">{supportError}</Alert> : null}
            {supportSuccess ? <Alert severity="success">{supportSuccess}</Alert> : null}
            <TextField
              label="نام و نام خانوادگی"
              value={supportForm.fullName}
              onChange={(e) => setSupportForm((p) => ({ ...p, fullName: e.target.value }))}
              fullWidth
              variant="standard"
              helperText="نام و نام خانوادگی خود را کامل وارد کنید."
            />
            <TextField
              label="شماره موبایل"
              value={supportForm.mobile}
              onChange={(e) =>
                setSupportForm((p) => ({ ...p, mobile: toEnglishDigits(e.target.value) }))
              }
              fullWidth
              variant="standard"
              helperText="شماره ۱۱ رقمی بدون فاصله (مثلاً 0912xxxxxxx)."
              InputProps={{
                className: "login-input",
                startAdornment: (
                  <InputAdornment position="start">
                    <PhoneIphoneRoundedIcon />
                  </InputAdornment>
                ),
              }}
            />
            <TextField
              select
              label="پایه تحصیلی"
              value={supportForm.grade}
              onChange={(e) => setSupportForm((p) => ({ ...p, grade: e.target.value }))}
              fullWidth
              variant="standard"
              helperText="پایه تحصیلی فعلی خود را مشخص کنید."
            >
              <MenuItem value="">انتخاب کنید</MenuItem>
              <MenuItem value="7">هفتم</MenuItem>
              <MenuItem value="8">هشتم</MenuItem>
              <MenuItem value="9">نهم</MenuItem>
              <MenuItem value="10">دهم</MenuItem>
              <MenuItem value="11">یازدهم</MenuItem>
              <MenuItem value="12">دوازدهم</MenuItem>
              <MenuItem value="other">دیگر</MenuItem>
            </TextField>
            <TextField
              select
              label="نوع مشکل"
              value={supportForm.issueType}
              onChange={(e) => setSupportForm((p) => ({ ...p, issueType: e.target.value }))}
              fullWidth
              variant="standard"
              helperText="نوع مشکل خود را انتخاب کنید."
            >
              <MenuItem value="">انتخاب کنید</MenuItem>
              <MenuItem value="login">مشکل ورود</MenuItem>
              <MenuItem value="password">فراموشی رمز</MenuItem>
              <MenuItem value="payment">مشکل پرداخت</MenuItem>
              <MenuItem value="content">مشکل محتوا/سوالات</MenuItem>
              <MenuItem value="other">سایر</MenuItem>
            </TextField>
            <TextField
              label="توضیحات"
              value={supportForm.description}
              onChange={(e) => setSupportForm((p) => ({ ...p, description: e.target.value }))}
              fullWidth
              variant="standard"
              multiline
              minRows={3}
              helperText="شرح کوتاهی از مشکل بنویسید."
            />
            {supportTickets.length > 0 ? (
              <Box className="support-ticket-table">
                <Box className="support-ticket-row support-ticket-head">
                  <Typography>نام</Typography>
                  <Typography>موبایل</Typography>
                  <Typography>نوع مشکل</Typography>
                  <Typography>وضعیت</Typography>
                </Box>
                {supportTickets.map((ticket, idx) => (
                  <Box key={`${ticket.mobile}-${idx}`} className="support-ticket-row">
                    <Typography>{ticket.fullName}</Typography>
                    <Typography>{ticket.mobile}</Typography>
                    <Typography>
                      {ticket.issueType === "login"
                        ? "مشکل ورود"
                        : ticket.issueType === "password"
                          ? "فراموشی رمز"
                          : ticket.issueType === "payment"
                            ? "مشکل پرداخت"
                            : ticket.issueType === "content"
                              ? "مشکل محتوا"
                              : "سایر"}
                    </Typography>
                    <Typography className={`support-status support-status-${ticket.status}`}>
                      {ticket.status === "pending"
                        ? "در انتظار"
                        : ticket.status === "in-progress"
                          ? "در حال پیگیری"
                          : "انجام شد"}
                    </Typography>
                  </Box>
                ))}
              </Box>
            ) : null}
          </Stack>
        </DialogContent>
        <DialogActions className="support-dialog-actions">
          <Button
            onClick={() => {
              if (!supportSubmitting) setIsSupportOpen(false);
            }}
            disabled={supportSubmitting}
          >
            انصراف
          </Button>
          <Button
            variant="contained"
            onClick={async () => {
              if (supportSubmitting) return;
              const { fullName, mobile, issueType, description } = supportForm;
              if (!fullName.trim() || !mobile.trim() || !issueType || !description.trim()) {
                setSupportError("پر کردن نام، موبایل، نوع مشکل و توضیحات الزامی است.");
                setSupportSuccess(null);
                return;
              }
              setSupportError(null);
              setSupportSuccess(null);
              setSupportSubmitting(true);
              try {
                await createSupportTicket({
                  fullName: supportForm.fullName.trim(),
                  mobile: supportForm.mobile.trim(),
                  grade: supportForm.grade,
                  issueType: supportForm.issueType,
                  description: supportForm.description.trim(),
                  status: supportForm.status,
                });
                setSupportSuccess("تیکت شما ثبت شد. پشتیبانی به زودی با شما تماس می‌گیرد.");
                setSupportTickets((prev) => [
                  {
                    fullName: supportForm.fullName.trim(),
                    mobile: supportForm.mobile.trim(),
                    grade: supportForm.grade,
                    issueType: supportForm.issueType,
                    description: supportForm.description.trim(),
                    status: supportForm.status,
                  },
                  ...prev,
                ]);
                setSupportForm({
                  fullName: "",
                  mobile: "",
                  grade: "",
                  issueType: "",
                  description: "",
                  status: "pending",
                });
              } catch (error) {
                console.error("support ticket error", error);
                setSupportError("ثبت تیکت ناموفق بود. دوباره تلاش کنید.");
              } finally {
                setSupportSubmitting(false);
              }
            }}
            disabled={supportSubmitting}
          >
            {supportSubmitting ? "در حال ارسال..." : "ارسال تیکت"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default LoginPage;
