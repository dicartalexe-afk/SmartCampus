import { useEffect, useState } from "react";
import { Moon, ShieldCheck, Sun } from "lucide-react";
import smartLogoAlt from "../assets/brand/smart_logo_alt.png";
import googleLogo from "../assets/brand/Google_Favicon_2025.svg";
import type { Language } from "../types";
import { authStrings } from "../i18n/catalog";

type Props = {
  onEmailLogin: (email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  onRegister: (name: string, email: string, password: string) => Promise<{ ok: boolean; message?: string }>;
  onGoogleLogin: () => Promise<void>;
  googleLoginUsesRedirect?: boolean;
  resolvedTheme: "light" | "dark";
  setTheme: (theme: "light" | "dark" | "system") => void;
  language: Language;
};

export function AuthPage({
  onEmailLogin,
  onRegister,
  onGoogleLogin,
  googleLoginUsesRedirect = false,
  resolvedTheme,
  setTheme,
  language,
}: Props) {
  const a = authStrings[language];
  const [mode, setMode] = useState<"login" | "register">("login");
  const [name, setName] = useState(a.demoName);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [googleLoading, setGoogleLoading] = useState(false);
  const [formError, setFormError] = useState("");

  useEffect(() => {
    setName(authStrings[language].demoName);
  }, [language]);

  const submit = async () => {
    if (!email.trim() || !password.trim()) {
      setFormError(a.fillEmailPassword);
      return;
    }
    if (mode === "register" && !name.trim()) {
      setFormError(a.enterName);
      return;
    }
    const result =
      mode === "login" ? await onEmailLogin(email.trim(), password) : await onRegister(name.trim(), email.trim(), password);
    setFormError(result.ok ? "" : result.message || a.loginFailed);
  };

  return (
    <div className={`flex min-h-screen items-center justify-center p-4 sm:p-8 ${resolvedTheme === "dark" ? "bg-auth-gradient-dark" : "bg-auth-gradient"}`}>
      <div className={`w-full max-w-[980px] overflow-hidden rounded-[28px] border shadow-[0_30px_90px_rgba(15,23,42,0.18)] backdrop-blur md:grid md:grid-cols-[1fr_1fr] ${resolvedTheme === "dark" ? "border-[#334155] bg-[#0f172acc]" : "border-[#E6ECF8] bg-white/90"}`}>
        <section className="hidden p-8 md:block">
          <div className={`h-full rounded-3xl border p-7 ${resolvedTheme === "dark" ? "border-[#334155] bg-[#0b1425]" : "border-[#D9E5FF] bg-white"}`}>
            <div className="mb-6 flex items-center gap-3">
              <img src={smartLogoAlt} alt="SmartCampus logo" className="h-11 w-11 rounded-xl object-cover mt-1"/>
              <div>
                <p className={`text-[24px] font-extrabold ${resolvedTheme === "dark" ? "text-[#E2E8F0]" : "text-[#0F172A]"}`}>SmartCampus</p>
                <p className="text-[13px] text-[#64748B]">{a.tagline}</p>
              </div>
            </div>
            <h2 className={`max-w-md text-[30px] font-extrabold leading-tight ${resolvedTheme === "dark" ? "text-[#E2E8F0]" : "text-[#0F172A]"}`}>{a.hero}</h2>
            <div className="mt-6 space-y-3">
              {a.bullets.map((item) => (
                <div key={item} className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-[14px] ${resolvedTheme === "dark" ? "border-[#334155] bg-[#111d32] text-[#d6e2f3]" : "border-[#E5ECF9] bg-white text-[#1E293B]"}`}>
                  <ShieldCheck className="h-4 w-4 text-[#2563EB]" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </section>
        <section className="p-6 sm:p-8">
          <div className="mx-auto max-w-[420px]">
            <div className="mb-5 flex justify-end">
              <div className={`inline-flex rounded-full border p-1 ${resolvedTheme === "dark" ? "border-[#334155] bg-[#0b1425]" : "border-[#DCE7FA] bg-[#F8FAFF]"}`}>
                <button className={`rounded-full px-3 py-1.5 ${resolvedTheme === "light" ? "bg-white text-[#2563EB] shadow-sm" : "text-[#94A3B8]"}`} onClick={() => setTheme("light")}>
                  <Sun className="h-4 w-4" />
                </button>
                <button className={`rounded-full px-3 py-1.5 ${resolvedTheme === "dark" ? "bg-[#1e293b] text-white shadow-sm" : "text-[#94A3B8]"}`} onClick={() => setTheme("dark")}>
                  <Moon className="h-4 w-4" />  
                </button>
              </div>
            </div>
            <div className={`mb-6 inline-flex rounded-full border p-1 ${resolvedTheme === "dark" ? "border-[#334155] bg-[#0b1425]" : "border-[#DCE7FA] bg-[#F8FAFF]"}`}>
              <button
                className={`rounded-full px-4 py-2 text-[14px] ${mode === "login" ? "bg-white text-[#2563EB] shadow-sm" : resolvedTheme === "dark" ? "text-[#9fb2ce]" : "text-[#64748B]"}`}
                onClick={() => setMode("login")}
              >
                {a.loginTab}
              </button>
              <button
                className={`rounded-full px-4 py-2 text-[14px] ${mode === "register" ? "bg-white text-[#2563EB] shadow-sm" : resolvedTheme === "dark" ? "text-[#9fb2ce]" : "text-[#64748B]"}`}
                onClick={() => setMode("register")}
              >
                {a.registerTab}
              </button>
            </div>
            <h1 className={`text-[28px] font-bold ${resolvedTheme === "dark" ? "text-[#E2E8F0]" : "text-[#0F172A]"}`}>{mode === "login" ? a.welcomeLogin : a.welcomeRegister}</h1>
            {googleLoginUsesRedirect ? (
              <p className="mt-1 text-[12px] text-[#64748B]">
                {language === "en"
                  ? "In the mobile app, Google opens in the browser and returns here after sign-in."
                  : language === "kk"
                    ? "Қолданбада Google браузерде ашылады, кіргеннен кейін осы жерге ораласыз."
                    : "В приложении Google откроется в браузере и вернёт вас сюда после входа."}
              </p>
            ) : null}
            <div className="mt-6 space-y-3">
              {mode === "register" ? (
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={a.namePh}
                  className={`h-12 w-full rounded-xl border px-4 outline-none focus:border-[#93C5FD] ${resolvedTheme === "dark" ? "border-[#334155] bg-[#0b1425] text-[#E2E8F0]" : "border-[#D7E2F4] bg-white"}`}
                />
              ) : null}
              <input
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={a.emailPh}
                className={`h-12 w-full rounded-xl border px-4 outline-none focus:border-[#93C5FD] ${resolvedTheme === "dark" ? "border-[#334155] bg-[#0b1425] text-[#E2E8F0]" : "border-[#D7E2F4] bg-white"}`}
              />
              <input
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                placeholder={a.passwordPh}
                className={`h-12 w-full rounded-xl border px-4 outline-none focus:border-[#93C5FD] ${resolvedTheme === "dark" ? "border-[#334155] bg-[#0b1425] text-[#E2E8F0]" : "border-[#D7E2F4] bg-white"}`}
              />
              <button onClick={submit} className="h-12 w-full rounded-xl bg-gradient-to-r from-[#2563EB] to-[#4F46E5] text-[15px] font-semibold text-white shadow-[0_10px_24px_rgba(37,99,235,0.35)]">
                {mode === "login" ? a.submitLogin : a.submitRegister}
              </button>
              {formError ? <p className="text-[12px] text-[#EF4444]">{formError}</p> : null}
            </div>
            <div className="my-5 flex items-center gap-3 text-[12px] text-[#94A3B8]">
            <span className={`h-px flex-1 ${resolvedTheme === "dark" ? "bg-[#334155]" : "bg-[#D7E2F4]"}`} />
            </div>
            <div className="grid gap-2">
              <SocialButton
                label={googleLoading ? a.googleLoading : a.google}
                dark={resolvedTheme === "dark"}
                onClick={async () => {
                  if (googleLoading) return;
                  setGoogleLoading(true);
                  try {
                    await onGoogleLogin();
                  } finally {
                    setGoogleLoading(false);
                  }
                }}
              />
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function SocialButton({ label, onClick, dark }: { label: string; onClick: () => void; dark: boolean }) {
  return (
    <button onClick={onClick} className={`flex h-11 items-center justify-center gap-2 rounded-xl border text-[13px] font-medium ${dark ? "border-[#334155] bg-[#0b1425] text-[#E2E8F0]" : "border-[#D7E2F4] bg-white text-[#334155]"}`}>
      <img src={googleLogo} alt="Google" className="h-4 w-4" />
      {label}
    </button>
  );
}
