import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  getRegisterCities,
  getRegisterGrades,
  getRegisterStates,
  type RegisterCityItem,
  type RegisterGradeItem,
  type RegisterStateItem,
} from "../api/auth";
import { changePassword, getProfileMe, updateProfileMe } from "../api/profile";
import { safeMessage } from "../utils/message";
import { toEnglishDigits } from "../utils/number";
import { clearAuthStorage } from "../utils/token";
import "../styles/profile.css";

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

  const [states, setStates] = useState<RegisterStateItem[]>([]);
  const [cities, setCities] = useState<RegisterCityItem[]>([]);
  const [grades, setGrades] = useState<RegisterGradeItem[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const getApiErrorMessage = (incomingError: unknown, fallback: string) => {
    const responseData = (incomingError as { response?: { data?: unknown } })
      ?.response?.data as { message?: string; Message?: string } | undefined;

    return safeMessage(responseData?.message ?? responseData?.Message, fallback);
  };

  const handleStateChange = async (nextStateId: string) => {
    setStateId(nextStateId);
    setCityId("");

    const parsedStateId = Number.parseInt(nextStateId, 10);
    if (!Number.isFinite(parsedStateId) || parsedStateId <= 0) {
      setCities([]);
      return;
    }

    try {
      const cityList = await getRegisterCities(parsedStateId);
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
      setStatusMessage(null);

      try {
        const [profilePayload, gradeList, stateList] = await Promise.all([
          getProfileMe(),
          getRegisterGrades(),
          getRegisterStates(),
        ]);

        setGrades([...gradeList].sort((a, b) => b.id - a.id));
        setStates(stateList);

        const data = profilePayload as Record<string, unknown>;
        const resolvedUserId = String((data.userId ?? data.UserId ?? "") as string);
        const resolvedMobile = String(
          (data.mobileNumber ?? data.MobileNumber ?? "") as string,
        );
        const resolvedNationalCode = String(
          (data.nationalCode ?? data.NationalCode ?? "") as string,
        );
        const resolvedFirstName = String((data.firstName ?? data.FirstName ?? "") as string);
        const resolvedLastName = String((data.lastName ?? data.LastName ?? "") as string);

        const resolvedGradeId = Number.parseInt(
          String((data.gradeId ?? data.GradeId ?? "") as string),
          10,
        );
        const resolvedStateId = Number.parseInt(
          String((data.stateId ?? data.StateId ?? "") as string),
          10,
        );
        const resolvedCityId = Number.parseInt(
          String((data.cityId ?? data.CityId ?? "") as string),
          10,
        );

        setUserId(resolvedUserId);
        setMobileNumber(resolvedMobile);
        setNationalCode(resolvedNationalCode);
        setFirstName(resolvedFirstName);
        setLastName(resolvedLastName);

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
      } catch (incomingError) {
        console.error("profile load failed", incomingError);
        setStatusMessage("دریافت اطلاعات پروفایل ناموفق بود.");
      } finally {
        setIsLoading(false);
      }
    };

    void loadProfile();
  }, []);

  const handleSaveProfile = async () => {
    if (!userId) {
      setStatusMessage("شناسه کاربر یافت نشد.");
      return;
    }

    setIsSaving(true);
    setStatusMessage(null);

    try {
      const parsedGradeId = Number.parseInt(gradeId, 10);
      const parsedCityId = Number.parseInt(cityId, 10);

      await updateProfileMe({
        mobileNumber: toEnglishDigits(mobileNumber.trim()),
        nationalCode: toEnglishDigits(nationalCode.trim()),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        gradeId:
          Number.isFinite(parsedGradeId) && parsedGradeId > 0 ? parsedGradeId : undefined,
        cityId:
          Number.isFinite(parsedCityId) && parsedCityId > 0 ? parsedCityId : undefined,
      });

      if (Number.isFinite(parsedGradeId) && parsedGradeId > 0) {
        localStorage.setItem("grade_id", String(parsedGradeId));
        localStorage.setItem("gradeId", String(parsedGradeId));
      }

      setStatusMessage("تغییرات پروفایل با موفقیت ذخیره شد.");
      navigate("/dashboard", { replace: true });
    } catch (incomingError) {
      setStatusMessage(getApiErrorMessage(incomingError, "ذخیره تغییرات ناموفق بود."));
    } finally {
      setIsSaving(false);
    }
  };

  const openPasswordModal = () => {
    setPasswordMessage(null);
    setNewPassword("");
    setConfirmNewPassword("");
    setIsPasswordModalOpen(true);
  };

  const handleChangePassword = async () => {
    if (!newPassword.trim() || !confirmNewPassword.trim()) {
      setPasswordMessage("لطفاً تمام فیلدهای رمز عبور را تکمیل کنید.");
      return;
    }

    const normalizedNewPassword = toEnglishDigits(newPassword.trim());
    const normalizedConfirmPassword = toEnglishDigits(confirmNewPassword.trim());

    if (normalizedNewPassword.length < 6) {
      setPasswordMessage("رمز عبور باید حداقل ۶ کاراکتر باشد.");
      return;
    }

    if (normalizedNewPassword !== normalizedConfirmPassword) {
      setPasswordMessage("رمز جدید و تکرار آن یکسان نیست.");
      return;
    }

    setIsChangingPassword(true);
    setPasswordMessage(null);

    try {
      await changePassword({
        newPassword: normalizedNewPassword,
        confirmNewPassword: normalizedConfirmPassword,
      });

      setIsPasswordModalOpen(false);
      setStatusMessage("رمز عبور با موفقیت تغییر کرد.");
    } catch (incomingError) {
      setPasswordMessage(
        getApiErrorMessage(incomingError, "تغییر رمز عبور ناموفق بود."),
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleConfirmLogout = () => {
    clearAuthStorage();
    localStorage.removeItem("register_locked_phone");
    localStorage.removeItem("register_from_otp");
    onLogout?.();
    navigate("/login", { replace: true });
  };

  return (
    <main className="profile-root" dir="rtl">
      <section className="profile-shell">
        <header className="profile-header">
          <div>
            <p className="profile-kicker">پروفایل کاربری</p>
            <h1>مدیریت اطلاعات دانش‌آموز</h1>
            <p>اطلاعات فردی، پایه تحصیلی و رمز عبور خود را از این بخش مدیریت کنید.</p>
          </div>
          <button type="button" className="profile-back-btn" onClick={() => navigate("/dashboard") }>
            بازگشت به داشبورد
          </button>
        </header>

        {isLoading ? <p className="profile-status">در حال دریافت اطلاعات...</p> : null}
        {statusMessage ? <p className="profile-status">{statusMessage}</p> : null}

        <section className="profile-card">
          <div className="profile-grid">
            <label>
              <span>شماره موبایل</span>
              <input
                value={mobileNumber}
                onChange={(event) => setMobileNumber(toEnglishDigits(event.target.value))}
                inputMode="numeric"
                maxLength={11}
              />
            </label>

            <label>
              <span>کد ملی</span>
              <input
                value={nationalCode}
                onChange={(event) => setNationalCode(toEnglishDigits(event.target.value))}
                inputMode="numeric"
                maxLength={10}
              />
            </label>

            <label>
              <span>نام</span>
              <input
                value={firstName}
                onChange={(event) => setFirstName(event.target.value)}
              />
            </label>

            <label>
              <span>نام خانوادگی</span>
              <input
                value={lastName}
                onChange={(event) => setLastName(event.target.value)}
              />
            </label>

            <label>
              <span>استان</span>
              <select
                value={stateId}
                onChange={(event) => {
                  void handleStateChange(event.target.value);
                }}
              >
                <option value="">انتخاب استان</option>
                {states.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>شهر</span>
              <select
                value={cityId}
                onChange={(event) => setCityId(event.target.value)}
              >
                <option value="">انتخاب شهر</option>
                {cities.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>

            <label>
              <span>پایه تحصیلی</span>
              <select
                value={gradeId}
                onChange={(event) => setGradeId(event.target.value)}
              >
                <option value="">انتخاب پایه</option>
                {grades.map((item) => (
                  <option key={item.id} value={String(item.id)}>
                    {item.title}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="profile-actions">
            <button
              type="button"
              className="profile-btn profile-btn-primary"
              onClick={handleSaveProfile}
              disabled={isLoading || isSaving || isChangingPassword}
            >
              {isSaving ? "در حال ذخیره..." : "ذخیره تغییرات"}
            </button>

            <button
              type="button"
              className="profile-btn profile-btn-secondary"
              onClick={openPasswordModal}
              disabled={isLoading || isSaving || isChangingPassword}
            >
              تغییر رمز عبور
            </button>

            <button
              type="button"
              className="profile-btn profile-btn-danger"
              onClick={() => setIsLogoutModalOpen(true)}
              disabled={isSaving || isChangingPassword}
            >
              خروج از حساب کاربری
            </button>
          </div>
        </section>
      </section>

      {isPasswordModalOpen ? (
        <div className="profile-modal-backdrop" role="presentation">
          <div className="profile-modal" role="dialog" aria-modal="true" aria-label="تغییر رمز عبور">
            <h3>تغییر رمز عبور</h3>

            {passwordMessage ? <p className="profile-modal-message">{passwordMessage}</p> : null}

            <label>
              <span>رمز عبور جدید</span>
              <input
                type="password"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
              />
            </label>

            <label>
              <span>تکرار رمز عبور جدید</span>
              <input
                type="password"
                value={confirmNewPassword}
                onChange={(event) => setConfirmNewPassword(event.target.value)}
              />
            </label>

            <div className="profile-modal-actions">
              <button
                type="button"
                className="profile-btn profile-btn-secondary"
                onClick={() => setIsPasswordModalOpen(false)}
                disabled={isChangingPassword}
              >
                انصراف
              </button>
              <button
                type="button"
                className="profile-btn profile-btn-primary"
                onClick={handleChangePassword}
                disabled={isChangingPassword}
              >
                {isChangingPassword ? "در حال ثبت..." : "ثبت رمز جدید"}
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {isLogoutModalOpen ? (
        <div className="profile-modal-backdrop" role="presentation">
          <div className="profile-modal" role="dialog" aria-modal="true" aria-label="خروج از حساب">
            <h3>خروج از حساب</h3>
            <p className="profile-modal-message">آیا مطمئن هستید می‌خواهید از حساب کاربری خارج شوید؟</p>
            <div className="profile-modal-actions">
              <button
                type="button"
                className="profile-btn profile-btn-secondary"
                onClick={() => setIsLogoutModalOpen(false)}
              >
                انصراف
              </button>
              <button type="button" className="profile-btn profile-btn-danger" onClick={handleConfirmLogout}>
                خروج
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </main>
  );
}

export default ProfilePage;
