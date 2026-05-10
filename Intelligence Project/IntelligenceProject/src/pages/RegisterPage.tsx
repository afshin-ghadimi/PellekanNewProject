import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
import { safeMessage } from "../utils/message";
import { toEnglishDigits } from "../utils/number";
import "../styles/auth.css";

type RegisterPageProps = {
  onLogin: () => void;
};

function RegisterPage({ onLogin }: RegisterPageProps) {
  const lockedPhoneNumber = localStorage.getItem("register_locked_phone")?.trim() ?? "";
  const isOtpRegisterFlow =
    localStorage.getItem("register_from_otp") === "1" &&
    lockedPhoneNumber.length > 0;

  const [phoneNumber, setPhoneNumber] = useState(isOtpRegisterFlow ? lockedPhoneNumber : "");
  const [password, setPassword] = useState("");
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
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const navigate = useNavigate();

  const getApiErrorMessage = (incomingError: unknown, fallback: string) => {
    const responseData = (incomingError as { response?: { data?: unknown } })
      ?.response?.data as { message?: string; Message?: string } | undefined;

    return safeMessage(responseData?.message ?? responseData?.Message, fallback);
  };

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
      } catch (incomingError) {
        setError(getApiErrorMessage(incomingError, "بارگذاری اطلاعات پایه ثبت‌نام ناموفق بود."));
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
      } catch (incomingError) {
        setError(getApiErrorMessage(incomingError, "بارگذاری لیست شهرها ناموفق بود."));
      }
    };

    void loadCities();
  }, [stateId]);

  const syncUserProfile = async () => {
    try {
      const payload = await getByUserIdAfterLogin();
      const data = payload.data ?? payload.Data;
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
    } catch {
      // ignore sync failure; user can continue
    }
  };

  const handleRegister = async () => {
    if (!phoneNumber.trim() || !password.trim()) {
      setError("شماره موبایل و رمز عبور الزامی است.");
      return;
    }

    const normalizedPassword = toEnglishDigits(password.trim());
    if (normalizedPassword.length < 6) {
      setError("رمز عبور باید حداقل ۶ کاراکتر باشد.");
      return;
    }

    if (!stateId || !cityId || !gradeId) {
      setError("انتخاب استان، شهر و پایه الزامی است.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        phoneNumber: toEnglishDigits(phoneNumber.trim()),
        password: normalizedPassword,
        firstName: firstName.trim() || undefined,
        lastName: lastName.trim() || undefined,
        nationalCode: toEnglishDigits(nationalCode.trim()) || undefined,
        stateId: Number(stateId),
        cityId: Number(cityId),
        gradeId: Number(gradeId),
      };

      const result = isOtpRegisterFlow
        ? await completeRegisterAfterOtp(payload)
        : await registerWithPassword(payload);

      const token =
        result.accessToken ?? result.AccessToken ?? result.token ?? result.Token;

      if (!token) {
        setError("توکن ورود از سرور دریافت نشد.");
        return;
      }

      localStorage.setItem("auth_token", token);
      localStorage.removeItem("register_locked_phone");
      localStorage.removeItem("register_from_otp");
      await syncUserProfile();
      onLogin();
      navigate("/dashboard", { replace: true });
    } catch (incomingError) {
      setError(getApiErrorMessage(incomingError, "ثبت‌نام ناموفق بود. دوباره تلاش کنید."));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="auth-root auth-root-login" dir="rtl">
      <section className="auth-shell">
        <article className="auth-card">
          <p className="auth-kicker">ایجاد حساب جدید</p>
          <h1>ثبت‌نام در پروژه هوش</h1>
          <p className="auth-subtitle">اطلاعات را کامل کنید تا تمرین‌ها برای پایه شما شخصی‌سازی شوند.</p>

          {error ? <div className="auth-error">{error}</div> : null}

          <div className="auth-form auth-grid">
            <label>
              <span>شماره موبایل (نام کاربری)</span>
              <input
                value={phoneNumber}
                disabled={isOtpRegisterFlow}
                onChange={(event) => setPhoneNumber(toEnglishDigits(event.target.value))}
                placeholder="09xxxxxxxxx"
              />
            </label>

            <label>
              <span>رمز عبور</span>
              <input
                type="password"
                value={password}
                onChange={(event) => setPassword(toEnglishDigits(event.target.value))}
                placeholder="حداقل ۶ کاراکتر"
              />
            </label>

            <label>
              <span>نام</span>
              <input value={firstName} onChange={(event) => setFirstName(event.target.value)} />
            </label>

            <label>
              <span>نام خانوادگی</span>
              <input value={lastName} onChange={(event) => setLastName(event.target.value)} />
            </label>

            <label>
              <span>کد ملی</span>
              <input
                value={nationalCode}
                onChange={(event) => setNationalCode(toEnglishDigits(event.target.value))}
              />
            </label>

            <label>
              <span>پایه تحصیلی</span>
              <select
                value={gradeId}
                disabled={isLoadingMeta || isSubmitting}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setGradeId(nextValue ? Number(nextValue) : "");
                }}
              >
                <option value="">انتخاب پایه</option>
                {grades.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>استان</span>
              <select
                value={stateId}
                disabled={isLoadingMeta || isSubmitting}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setStateId(nextValue ? Number(nextValue) : "");
                }}
              >
                <option value="">انتخاب استان</option>
                {states.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>شهر</span>
              <select
                value={cityId}
                disabled={!stateId || isSubmitting}
                onChange={(event) => {
                  const nextValue = event.target.value;
                  setCityId(nextValue ? Number(nextValue) : "");
                }}
              >
                <option value="">انتخاب شهر</option>
                {cities.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <button type="button" className="auth-submit" onClick={handleRegister} disabled={isSubmitting || isLoadingMeta}>
            {isSubmitting ? "در حال ثبت‌نام..." : "ثبت‌نام و ورود"}
          </button>

          <Link to="/login" className="auth-switcher auth-switcher-full">
            <span className="auth-footnote">حساب دارید؟</span>
            <span className="auth-switcher-link">ورود</span>
          </Link>
        </article>

        <aside className="auth-side-panel" aria-hidden="true">
          <div className="auth-side-inner">
            <p className="auth-side-kicker">قدم اول موفقیت</p>
            <h2>پروفایل آموزشی خودت را بساز</h2>
            <ul className="auth-side-list">
              <li>انتخاب پایه و محل تحصیل</li>
              <li>دسترسی سریع به تمرین‌های مناسب سطح</li>
              <li>شروع برنامه‌ریزی برای آزمون ورودی</li>
              <li>ورود مستقیم به مسیر یادگیری هوش</li>
            </ul>
            <div className="auth-side-badges">
              <span>تمرین هدفمند</span>
              <span>پایش پیشرفت</span>
              <span>سوالات استاندارد</span>
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}

export default RegisterPage;
