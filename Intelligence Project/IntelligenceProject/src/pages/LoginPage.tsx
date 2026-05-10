import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  getByUserIdAfterLogin,
  loginOtpCreate,
  loginOtpVerify,
  loginWithPassword,
} from "../api/auth";
import { safeMessage } from "../utils/message";
import { toEnglishDigits } from "../utils/number";
import { clearAuthStorage } from "../utils/token";
import "../styles/auth.css";

type LoginPageProps = {
  onLogin: () => void;
};

function LoginPage({ onLogin }: LoginPageProps) {
  const [mode, setMode] = useState<"password" | "otp">("password");
  const [userNameOrEmail, setUserNameOrEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpMobile, setOtpMobile] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  const getApiErrorMessage = (incomingError: unknown, fallback: string) => {
    const responseData = (incomingError as { response?: { data?: unknown } })
      ?.response?.data as { message?: string; Message?: string } | undefined;

    return safeMessage(responseData?.message ?? responseData?.Message, fallback);
  };

  const resolveToken = (payload: {
    accessToken?: string;
    AccessToken?: string;
    token?: string;
    Token?: string;
  }) => payload.accessToken ?? payload.AccessToken ?? payload.token ?? payload.Token;

  const syncUserProfile = async () => {
    try {
      const payload = await getByUserIdAfterLogin();
      const data = payload.data ?? payload.Data;
      if (!data) {
        return false;
      }

      const rawGradeId =
        data.gradeId ??
        data.GradeId ??
        data.grade?.id ??
        data.grade?.Id ??
        data.Grade?.id ??
        data.Grade?.Id;

      const gradeId =
        typeof rawGradeId === "number"
          ? rawGradeId
          : Number.parseInt(String(rawGradeId ?? ""), 10);

      if (Number.isFinite(gradeId)) {
        localStorage.setItem("grade_id", String(gradeId));
        localStorage.setItem("gradeId", String(gradeId));
      }
      return true;
    } catch {
      return true;
    }
  };

  const completeLogin = async () => {
    onLogin();
    navigate("/dashboard", { replace: true });
  };

  const handlePasswordLogin = async () => {
    if (!userNameOrEmail.trim() || !password.trim()) {
      setError("شماره موبایل/ایمیل و رمز عبور الزامی است.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = await loginWithPassword({
        userNameOrEmail: toEnglishDigits(userNameOrEmail.trim()),
        password: toEnglishDigits(password.trim()),
      });

      const token = resolveToken(payload);
      if (!token) {
        setError("توکن ورود از سرور دریافت نشد.");
        return;
      }

      localStorage.setItem("auth_token", token);
      await syncUserProfile();
      await completeLogin();
    } catch (incomingError) {
      setError(
        getApiErrorMessage(incomingError, "ورود ناموفق بود. اطلاعات را بررسی کنید."),
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreateOtp = async () => {
    if (!otpMobile.trim()) {
      setError("شماره موبایل را وارد کنید.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = await loginOtpCreate({ mobile: toEnglishDigits(otpMobile.trim()) });
      const status = payload.status ?? payload.Status;
      if (typeof status === "number" && status >= 400) {
        setError(safeMessage(payload.message ?? payload.Message, "ارسال کد تایید ناموفق بود."));
        return;
      }
      setOtpSent(true);
    } catch (incomingError) {
      setError(getApiErrorMessage(incomingError, "ارسال کد تایید ناموفق بود."));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otpMobile.trim() || !otpCode.trim()) {
      setError("شماره موبایل و کد تایید الزامی است.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = await loginOtpVerify({
        mobile: toEnglishDigits(otpMobile.trim()),
        code: toEnglishDigits(otpCode.trim()),
      });

      const status = payload.status ?? payload.Status;
      const data = payload.data ?? payload.Data;
      const token = data?.jwtToken ?? data?.JWTToken ?? data?.token ?? data?.Token;

      if ((typeof status === "number" && status >= 400) || !token) {
        setError(safeMessage(payload.message ?? payload.Message, "کد تایید معتبر نیست."));
        return;
      }

      localStorage.setItem("auth_token", token);
      const hasProfile = await syncUserProfile();
      if (!hasProfile) {
        clearAuthStorage();
        localStorage.setItem("register_locked_phone", toEnglishDigits(otpMobile.trim()));
        localStorage.setItem("register_from_otp", "1");
        navigate("/register", { replace: true });
        return;
      }

      await completeLogin();
    } catch (incomingError) {
      setError(getApiErrorMessage(incomingError, "کد تایید معتبر نیست."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-root auth-root-login" dir="rtl">
      <section className="auth-shell">
        <article className="auth-card">
          <p className="auth-kicker">ورود به حساب</p>
          <h1>شروع تمرین هوش</h1>
          <p className="auth-subtitle">برای ادامه مسیر، وارد حساب کاربری خود شوید.</p>

          <div className="auth-tabs" role="tablist" aria-label="روش ورود">
            <button
              type="button"
              className={mode === "password" ? "auth-tab active" : "auth-tab"}
              onClick={() => {
                setMode("password");
                setError(null);
              }}
            >
              ورود با رمز
            </button>
            <button
              type="button"
              className={mode === "otp" ? "auth-tab active" : "auth-tab"}
              onClick={() => {
                setMode("otp");
                setError(null);
              }}
            >
              ورود با OTP
            </button>
          </div>

          {error ? <div className="auth-error">{error}</div> : null}

          {mode === "password" ? (
            <div className="auth-form">
              <label>
                <span>شماره موبایل یا ایمیل</span>
                <input
                  value={userNameOrEmail}
                  onChange={(event) => setUserNameOrEmail(toEnglishDigits(event.target.value))}
                  placeholder="مثال: 0912..."
                />
              </label>
              <label>
                <span>رمز عبور</span>
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(toEnglishDigits(event.target.value))}
                  placeholder="رمز عبور"
                />
              </label>
              <button type="button" className="auth-submit" onClick={handlePasswordLogin} disabled={isSubmitting}>
                {isSubmitting ? "در حال بررسی..." : "ورود"}
              </button>
            </div>
          ) : (
            <div className="auth-form">
              <label>
                <span>شماره موبایل</span>
                <input
                  value={otpMobile}
                  onChange={(event) => setOtpMobile(toEnglishDigits(event.target.value))}
                  placeholder="09xxxxxxxxx"
                />
              </label>

              {otpSent ? (
                <label>
                  <span>کد تایید</span>
                  <input
                    value={otpCode}
                    onChange={(event) => setOtpCode(toEnglishDigits(event.target.value))}
                    placeholder="کد ۵ یا ۶ رقمی"
                  />
                </label>
              ) : null}

              {!otpSent ? (
                <button type="button" className="auth-submit" onClick={handleCreateOtp} disabled={isSubmitting}>
                  {isSubmitting ? "در حال ارسال..." : "ارسال کد تایید"}
                </button>
              ) : (
                <button type="button" className="auth-submit" onClick={handleVerifyOtp} disabled={isSubmitting}>
                  {isSubmitting ? "در حال بررسی..." : "تایید و ورود"}
                </button>
              )}
            </div>
          )}

          <Link to="/register" className="auth-switcher auth-switcher-full">
            <span className="auth-footnote">حساب ندارید؟</span>
            <span className="auth-switcher-link">ثبت‌نام کنید</span>
          </Link>
        </article>

        <aside className="auth-side-panel" aria-hidden="true">
          <div className="auth-side-inner">
            <p className="auth-side-kicker">پروژه هوش</p>
            <h2>آمادگی برای آزمون‌های تیزهوشان و نمونه دولتی</h2>
            <ul className="auth-side-list">
              <li>پوشش کامل ۵ مبحث هوش</li>
              <li>مسیر تمرین سطح‌بندی‌شده</li>
              <li>سوالات استاندارد و هدفمند</li>
              <li>مرور مستمر برای افزایش دقت</li>
            </ul>
            <div className="auth-side-badges">
              <span>هوش منطقی</span>
              <span>هوش عددی</span>
              <span>هوش کلامی</span>
              <span>هوش تصویری و فضایی</span>
              <span>هوش تحلیلی</span>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}

export default LoginPage;
