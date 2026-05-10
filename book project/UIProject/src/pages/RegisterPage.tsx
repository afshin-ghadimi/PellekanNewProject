import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Container,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import PersonRoundedIcon from "@mui/icons-material/PersonRounded";
import PhoneIphoneRoundedIcon from "@mui/icons-material/PhoneIphoneRounded";
import BadgeRoundedIcon from "@mui/icons-material/BadgeRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import FmdGoodRoundedIcon from "@mui/icons-material/FmdGoodRounded";
import { useNavigate } from "react-router-dom";
import {
  completeRegisterAfterOtp,
  getByUserIdAfterLogin,
  getRegisterCities,
  getRegisterGrades,
  getRegisterStates,
  registerWithPassword,
  type RegisterCityItem,
  type RegisterGradeItem,
  type RegisterStateItem,
} from "../api/auth";
import { toEnglishDigits } from "../utils/number";
import { safeMessage } from "../utils/message";
import {
  getProgramBrandSuffix,
  getStoredGradeId,
} from "../utils/program-labels";

type RegisterPageProps = {
  onLogin: () => void;
};

function RegisterPage({ onLogin }: RegisterPageProps) {
  const lockedPhoneNumber = localStorage.getItem("register_locked_phone")?.trim() ?? "";
  const isOtpRegisterFlow = localStorage.getItem("register_from_otp") === "1" && !!lockedPhoneNumber;
  const initialPhoneNumber = isOtpRegisterFlow ? lockedPhoneNumber : "";
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState(initialPhoneNumber);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [nationalCode, setNationalCode] = useState("");
  const [stateId, setStateId] = useState<number | "">("");
  const [cityId, setCityId] = useState<number | "">("");
  const [gradeId, setGradeId] = useState<number | "">("");

  const [states, setStates] = useState<RegisterStateItem[]>([]);
  const [cities, setCities] = useState<RegisterCityItem[]>([]);
  const [grades, setGrades] = useState<RegisterGradeItem[]>([]);

  const [isLoadingMeta, setIsLoadingMeta] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [registerError, setRegisterError] = useState<string | null>(null);
  const [registerSuccess, setRegisterSuccess] = useState<string | null>(null);
  const navigate = useNavigate();
  const storedGradeId = getStoredGradeId();
  const brandSuffix = getProgramBrandSuffix(storedGradeId);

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

  const callStudentSyncAfterLogin = async () => {
    try {
      const payload = await getByUserIdAfterLogin();
      const data = payload?.data ?? payload?.Data;
      if (!data) {
        return;
      }

      const rawGradeId =
        data?.gradeId ??
        data?.GradeId ??
        data?.grade?.id ??
        data?.grade?.Id ??
        data?.Grade?.id ??
        data?.Grade?.Id;

      const resolvedGradeId =
        typeof rawGradeId === "number"
          ? rawGradeId
          : Number.parseInt(String(rawGradeId ?? ""), 10);

      if (Number.isFinite(resolvedGradeId)) {
        localStorage.setItem("grade_id", String(resolvedGradeId));
        localStorage.setItem("gradeId", String(resolvedGradeId));
      }
    } catch (error) {
      console.error("خطا در دریافت اطلاعات کاربر پس از ثبت‌نام", error);
    }
  };

  useEffect(() => {
    if (!isOtpRegisterFlow && lockedPhoneNumber) {
      localStorage.removeItem("register_locked_phone");
    }
    if (!isOtpRegisterFlow) {
      localStorage.removeItem("register_from_otp");
    }
  }, [isOtpRegisterFlow, lockedPhoneNumber]);

  useEffect(() => {
    const loadMeta = async () => {
      setIsLoadingMeta(true);
      try {
        const [stateResult, gradeResult] = await Promise.all([
          getRegisterStates(),
          getRegisterGrades(),
        ]);
        setStates(stateResult);
        setGrades([...gradeResult].sort((a, b) => b.id - a.id));
      } catch (error) {
        setRegisterError(
          getApiErrorMessage(error, "بارگذاری اطلاعات پایه ثبت‌نام ناموفق بود."),
        );
      } finally {
        setIsLoadingMeta(false);
      }
    };

    void loadMeta();
  }, []);

  useEffect(() => {
    if (!stateId) {
      setCities([]);
      setCityId("");
      return;
    }

    const loadCities = async () => {
      try {
        const result = await getRegisterCities(Number(stateId));
        setCities(result);
        setCityId((prev) =>
          result.some((item) => item.id === prev) ? prev : "",
        );
      } catch (error) {
        setRegisterError(
          getApiErrorMessage(error, "بارگذاری لیست شهرها ناموفق بود."),
        );
      }
    };

    void loadCities();
  }, [stateId]);

  const handleRegister = async () => {
    if (!phoneNumber.trim() || !password.trim()) {
      setRegisterError("شماره موبایل و رمز عبور الزامی است.");
      return;
    }

    const normalizedPassword = toEnglishDigits(password);
    if (normalizedPassword.length < 6) {
      setRegisterError("رمز عبور باید حداقل ۶ کاراکتر باشد.");
      return;
    }

    if (!stateId || !cityId || !gradeId) {
      setRegisterError("انتخاب استان، شهر و پایه الزامی است.");
      return;
    }

    setRegisterError(null);
    setRegisterSuccess(null);
    setIsSubmitting(true);

    try {
      const registerPayload = {
        phoneNumber: phoneNumber.trim(),
        password: normalizedPassword,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        nationalCode: nationalCode.trim() || undefined,
        stateId: Number(stateId),
        cityId: Number(cityId),
        gradeId: Number(gradeId),
      };

      const payload = isOtpRegisterFlow
        ? await completeRegisterAfterOtp(registerPayload)
        : await registerWithPassword(registerPayload);

      const accessToken =
        payload?.accessToken ??
        payload?.AccessToken ??
        payload?.token ??
        payload?.Token;

      if (!accessToken) {
        setRegisterError("توکن ورود از سرور دریافت نشد.");
        return;
      }

      localStorage.setItem("auth_token", accessToken);
      localStorage.removeItem("register_locked_phone");
      localStorage.removeItem("register_from_otp");
      await callStudentSyncAfterLogin();
      onLogin();
      navigate("/home", { replace: true });
    } catch (error) {
      setRegisterError(
        getApiErrorMessage(error, "ثبت‌نام ناموفق بود. دوباره تلاش کنید."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Box className="login-root" dir="rtl">
      <Container maxWidth="sm" className="login-container">
        <Box className="login-layout">
          <Paper className="login-card" elevation={0}>
            <Stack spacing={2.2}>
              <Box>
                <Typography variant="overline" className="brand-overline">
                  {`پلکان ${brandSuffix}`}
                </Typography>
                <Typography variant="h4" className="card-title">
                  ثبت نام
                </Typography>
              </Box>

              {registerError && <Alert severity="error">{registerError}</Alert>}
              {registerSuccess && (
                <Alert severity="success">{registerSuccess}</Alert>
              )}

              <TextField
                label="شماره موبایل (نام کاربری)"
                fullWidth
                variant="standard"
                value={phoneNumber}
                disabled={isOtpRegisterFlow}
                onChange={(event) =>
                  setPhoneNumber(toEnglishDigits(event.target.value))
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
                label="نام"
                fullWidth
                variant="standard"
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
                InputLabelProps={{ className: "login-label" }}
                InputProps={{
                  className: "login-input",
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonRoundedIcon />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="نام خانوادگی"
                fullWidth
                variant="standard"
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
                InputLabelProps={{ className: "login-label" }}
                InputProps={{
                  className: "login-input",
                  startAdornment: (
                    <InputAdornment position="start">
                      <PersonRoundedIcon />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                label="کد ملی"
                fullWidth
                variant="standard"
                value={nationalCode}
                onChange={(event) =>
                  setNationalCode(toEnglishDigits(event.target.value))
                }
                InputLabelProps={{ className: "login-label" }}
                InputProps={{
                  className: "login-input",
                  startAdornment: (
                    <InputAdornment position="start">
                      <BadgeRoundedIcon />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                select
                label="استان"
                fullWidth
                variant="standard"
                value={stateId}
                disabled={isLoadingMeta || isSubmitting}
                onChange={(event) => setStateId(Number(event.target.value))}
                InputLabelProps={{ className: "login-label" }}
                InputProps={{
                  className: "login-input",
                  startAdornment: (
                    <InputAdornment position="start">
                      <FmdGoodRoundedIcon />
                    </InputAdornment>
                  ),
                }}
              >
                {states.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.title}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="شهر"
                fullWidth
                variant="standard"
                value={cityId}
                disabled={!stateId || isSubmitting}
                onChange={(event) => setCityId(Number(event.target.value))}
                InputLabelProps={{ className: "login-label" }}
                InputProps={{
                  className: "login-input",
                  startAdornment: (
                    <InputAdornment position="start">
                      <FmdGoodRoundedIcon />
                    </InputAdornment>
                  ),
                }}
              >
                {cities.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.title}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                label="پایه"
                fullWidth
                variant="standard"
                value={gradeId}
                disabled={isLoadingMeta || isSubmitting}
                onChange={(event) => setGradeId(Number(event.target.value))}
                InputLabelProps={{ className: "login-label" }}
                InputProps={{
                  className: "login-input",
                  startAdornment: (
                    <InputAdornment position="start">
                      <SchoolRoundedIcon />
                    </InputAdornment>
                  ),
                }}
              >
                {grades.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.title}
                  </MenuItem>
                ))}
              </TextField>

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
                    void handleRegister();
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
                        onClick={() => setShowPassword((prev) => !prev)}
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

              <Button
                size="large"
                variant="contained"
                className="primary-button"
                disabled={isSubmitting || isLoadingMeta}
                onClick={() => {
                  void handleRegister();
                }}
              >
                {isSubmitting ? "در حال ثبت‌نام..." : "ثبت‌نام"}
              </Button>

              <Button
                variant="text"
                color="secondary"
                className="login-register-link"
                disabled={isSubmitting}
                onClick={() => navigate("/login")}
              >
                <span className="login-register-text">قبلاً حساب ساخته‌اید؟</span>
                <span className="login-register-action">ورود</span>
              </Button>
            </Stack>
          </Paper>
        </Box>
      </Container>
    </Box>
  );
}

export default RegisterPage;
