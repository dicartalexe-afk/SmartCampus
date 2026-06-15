import { type ReactNode, useState } from "react";
import type { InterfaceDensity, Language, SessionUser, ThemeMode, TimeZoneOption } from "../types";
import { settingsIntegrationLabels, settingsToasts } from "../i18n/catalog";
import { settingsGeneral, settingsMenu, settingsPanels, timezoneLabels } from "../i18n/settings";
import { api } from "../lib/api";

type Props = {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  resolvedTheme: "light" | "dark";
  language: Language;
  setLanguage: (language: Language) => void;
  timezone: TimeZoneOption;
  setTimezone: (timezone: TimeZoneOption) => void;
  density: InterfaceDensity;
  setDensity: (density: InterfaceDensity) => void;
  showToast: (text: string, type?: "success" | "error" | "info") => void;
  sessionUser: SessionUser | null;
  accountPassword?: string;
  onPasswordChanged?: (email: string, newPassword: string) => void;
};

const timezoneOptions: TimeZoneOption[] = ["(GMT+5) Астана", "(GMT+6) Алматы", "(GMT+3) Москва", "(GMT+0) Лондон"];
const densityValues: InterfaceDensity[] = ["compact", "standard", "comfortable"];

export function SettingsPage({
  theme,
  setTheme,
  resolvedTheme,
  language,
  setLanguage,
  timezone,
  setTimezone,
  density,
  setDensity,
  showToast,
  sessionUser,
  accountPassword = "",
  onPasswordChanged,
}: Props) {
  const [panel, setPanel] = useState(0);
  const [saved, setSaved] = useState(false);
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [passSaving, setPassSaving] = useState(false);
  const dark = resolvedTheme === "dark";
  const cardClasses = dark ? "border-[#334155] bg-[#111827] text-[#E2E8F0]" : "border-[#E2E8F0] bg-white text-[#1E293B]";
  const buttonPassive = dark ? "text-[#CBD5E1] hover:bg-[#1E293B]" : "text-[#64748B] hover:bg-[#F8FAFC]";
  const inputClasses = dark ? "border-[#334155] bg-[#0F172A] text-[#E2E8F0]" : "border-[#E2E8F0] bg-white text-[#1E293B]";

  const menu = settingsMenu[language];
  const g = settingsGeneral[language];
  const sp = settingsPanels[language];
  const tzLabels = timezoneLabels[language];
  const integrationToasts = settingsToasts[language];
  const integrationLabels = settingsIntegrationLabels[language];

  const changePassword = async () => {
    if (!sessionUser?.id) {
      showToast("Войдите в аккаунт", "error");
      return;
    }
    if (newPass.length < 4) {
      showToast(integrationToasts.passShort, "error");
      return;
    }
    if (newPass !== confirmPass) {
      showToast(integrationToasts.passMismatch, "error");
      return;
    }
    if (accountPassword && currentPass !== accountPassword) {
      showToast(integrationToasts.passWrong, "error");
      return;
    }
    setPassSaving(true);
    try {
      await api.resetUserPassword(sessionUser.id, newPass);
      onPasswordChanged?.(sessionUser.email, newPass);
      setCurrentPass("");
      setNewPass("");
      setConfirmPass("");
      showToast(integrationToasts.passOk, "success");
    } catch {
      showToast("Не удалось сменить пароль. Запущен ли сервер?", "error");
    } finally {
      setPassSaving(false);
    }
  };

  return (
    <div>
      <h1 className="mb-4 text-[24px] font-bold">{g.pageTitle}</h1>
      <div className="grid gap-4 lg:grid-cols-[220px_1fr]">
        <aside className={`surface rounded-xl border p-3 shadow-[0_1px_3px_rgba(0,0,0,0.08)] ${cardClasses}`}>
          <div className="space-y-1">
            {menu.map((item, i) => (
              <button
                key={item}
                className={`h-10 w-full rounded-[8px] px-3 text-left text-[14px] ${panel === i ? "bg-[#EFF6FF] text-[#3B82F6]" : buttonPassive}`}
                onClick={() => setPanel(i)}
              >
                {item}
              </button>
            ))}
          </div>
        </aside>
        <section className={`surface rounded-xl border p-4 shadow-[0_1px_3px_rgba(0,0,0,0.08)] ${cardClasses}`}>
          {panel === 0 ? (
            <>
              <h2 className="mb-2 text-[16px] font-semibold">{menu[0]}</h2>
              <div>
                <SettingRow label={g.language}>
                  <select
                    value={language}
                    onChange={(e) => setLanguage(e.target.value as Language)}
                    className={`h-[38px] w-full rounded-[8px] border px-3 text-[14px] ${inputClasses}`}
                  >
                    {(["ru", "en", "kk"] as const).map((code) => (
                      <option key={code} value={code}>
                        {g.langNames[code]}
                      </option>
                    ))}
                  </select>
                </SettingRow>
                <SettingRow label={g.timezone}>
                  <select
                    value={timezone}
                    onChange={(e) => setTimezone(e.target.value as TimeZoneOption)}
                    className={`h-[38px] w-full rounded-[8px] border px-3 text-[14px] ${inputClasses}`}
                  >
                    {timezoneOptions.map((option) => (
                      <option key={option} value={option}>
                        {tzLabels[option]}
                      </option>
                    ))}
                  </select>
                </SettingRow>
                <SettingRow label={g.theme}>
                  <div className="flex flex-wrap gap-2">
                    <ThemeButton value="light" active={theme} onPick={setTheme}>
                      {g.themeLight}
                    </ThemeButton>
                    <ThemeButton value="dark" active={theme} onPick={setTheme}>
                      {g.themeDark}
                    </ThemeButton>
                    <ThemeButton value="system" active={theme} onPick={setTheme}>
                      {g.themeSystem}
                    </ThemeButton>
                  </div>
                </SettingRow>
                <SettingRow label={g.density}>
                  <select
                    value={density}
                    onChange={(e) => setDensity(e.target.value as InterfaceDensity)}
                    className={`h-[38px] w-full rounded-[8px] border px-3 text-[14px] ${inputClasses}`}
                  >
                    {densityValues.map((value) => (
                      <option key={value} value={value}>
                        {g.densityLabels[value]}
                      </option>
                    ))}
                  </select>
                </SettingRow>
              </div>
            </>
          ) : null}

          {panel === 1 ? (
            <div>
              <h2 className="mb-2 text-[16px] font-semibold">{sp.notif.title}</h2>
              {sp.notif.rows.map((name) => (
                <SettingRow key={name} label={name}>
                  <label className="inline-flex cursor-pointer items-center gap-2 text-[14px] text-[#64748B]">
                    <input type="checkbox" defaultChecked className="h-4 w-4 accent-[#3B82F6]" />
                    {sp.notif.enabled}
                  </label>
                </SettingRow>
              ))}
            </div>
          ) : null}

          {panel === 2 ? (
            <div>
              <h2 className="mb-2 text-[16px] font-semibold">{sp.security.title}</h2>
              <SettingRow label={sp.security.current}>
                <input
                  type="password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  className={`h-[38px] w-full rounded-[8px] border px-3 text-[14px] ${inputClasses}`}
                />
              </SettingRow>
              <SettingRow label={sp.security.newPass}>
                <input
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className={`h-[38px] w-full rounded-[8px] border px-3 text-[14px] ${inputClasses}`}
                />
              </SettingRow>
              <SettingRow label={sp.security.confirm}>
                <input
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className={`h-[38px] w-full rounded-[8px] border px-3 text-[14px] ${inputClasses}`}
                />
              </SettingRow>
              <button
                type="button"
                disabled={passSaving}
                className="mt-3 h-10 rounded-[8px] bg-[#3B82F6] px-4 text-[14px] font-medium text-white disabled:opacity-60"
                onClick={() => changePassword()}
              >
                {passSaving ? "…" : language === "en" ? "Change password" : language === "kk" ? "Құпия сөзді өзгерту" : "Сменить пароль"}
              </button>
            </div>
          ) : null}

          {panel === 3 ? (
            <div>
              <h2 className="mb-2 text-[16px] font-semibold">{sp.privacy.title}</h2>
              <SettingRow label={sp.privacy.showProfile}>
                <label className="inline-flex cursor-pointer items-center gap-2 text-[14px]">
                  <input type="checkbox" defaultChecked className="h-4 w-4 accent-[#3B82F6]" />
                  {sp.privacy.on}
                </label>
              </SettingRow>
              <SettingRow label={sp.privacy.showEmail}>
                <label className="inline-flex cursor-pointer items-center gap-2 text-[14px]">
                  <input type="checkbox" className="h-4 w-4 accent-[#3B82F6]" />
                  {sp.privacy.off}
                </label>
              </SettingRow>
              <SettingRow label={sp.privacy.whoChat}>
                <select className={`h-[38px] w-full rounded-[8px] border px-3 text-[14px] ${inputClasses}`}>
                  <option>{sp.privacy.chatAll}</option>
                  <option>{sp.privacy.chatContacts}</option>
                  <option>{sp.privacy.chatNone}</option>
                </select>
              </SettingRow>
            </div>
          ) : null}

          {panel === 4 ? (
            <div>
              <h2 className="mb-2 text-[16px] font-semibold">{sp.integrations.title}</h2>
              <SettingRow label={integrationLabels.googleCalendar}>
                <button
                  className={`h-[36px] rounded-[8px] border px-3 text-[13px] ${inputClasses}`}
                  onClick={() => showToast(integrationToasts.cal, "success")}
                >
                  {sp.integrations.connect}
                </button>
              </SettingRow>
              <SettingRow label={integrationLabels.teams}>
                <button
                  className={`h-[36px] rounded-[8px] border px-3 text-[13px] ${inputClasses}`}
                  onClick={() => showToast(integrationToasts.teams, "success")}
                >
                  {sp.integrations.connect}
                </button>
              </SettingRow>
              <SettingRow label={integrationLabels.telegram}>
                <button
                  className={`h-[36px] rounded-[8px] border px-3 text-[13px] ${inputClasses}`}
                  onClick={() => showToast(integrationToasts.bot, "success")}
                >
                  {sp.integrations.activate}
                </button>
              </SettingRow>
            </div>
          ) : null}

          {panel === 5 ? (
            <div className="space-y-3 text-[14px]">
              <h2 className="text-[16px] font-semibold">{sp.about.title}</h2>
              <div className={`rounded-lg border p-3 ${dark ? "border-[#334155] bg-[#0F172A]" : "border-[#E2E8F0] bg-[#F8FAFC]"}`}>
                <p>{sp.about.blurb}</p>
              </div>
              <p>
                {sp.about.version} <b>2.1.0</b>
              </p>
              <p>
                {sp.about.support} <b>support@smartcampus.edu</b>
              </p>
              <button
                className={`h-[36px] rounded-[8px] border px-3 text-[13px] ${inputClasses}`}
                onClick={() => showToast(integrationToasts.updates, "info")}
              >
                {sp.about.checkUpdates}
              </button>
            </div>
          ) : null}

          {panel !== 2 ? (
            <button
              type="button"
              className="mt-5 h-11 w-full rounded-[10px] bg-[#3B82F6] px-4 text-[15px] font-semibold text-white"
              onClick={() => {
                setSaved(true);
                showToast(g.toastSaved, "success");
                setTimeout(() => setSaved(false), 1200);
              }}
            >
              {saved ? g.saved : g.save}
            </button>
          ) : null}
        </section>
      </div>
    </div>
  );
}

function SettingRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid min-h-14 items-center border-b border-[#3341551f] py-2 md:grid-cols-2">
      <p className="text-[14px]">{label}</p>
      {children}
    </div>
  );
}

function ThemeButton({ value, active, onPick, children }: { value: ThemeMode; active: ThemeMode; onPick: (theme: ThemeMode) => void; children: ReactNode }) {
  return (
    <button
      className={`h-[34px] min-w-[5rem] rounded-[8px] border px-2 text-[14px] ${active === value ? "border-[#3B82F6] bg-[#3B82F6] text-white" : "border-[#E2E8F0] text-[#64748B]"}`}
      onClick={() => onPick(value)}
    >
      {children}
    </button>
  );
}
