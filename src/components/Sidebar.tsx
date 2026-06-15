import { Download, Menu, Moon, Smartphone, Sun } from "lucide-react";
import { isWebView, openExternalUrl } from "../lib/webview";
import type { PageId, UserRole } from "../types";
import { sidebarItemsByRole } from "../data/mockData";
import { useAppContext } from "../context/AppContext";
import { downloadLabel, mobileBlockSubtitle, mobileBlockTitle, navLabels } from "../i18n/portal";
import smartLogo from "../assets/brand/smart_logo.png";
import appStoreIcon from "../assets/brand/App_Store.svg";
import googlePlayIcon from "../assets/brand/Google_Play.svg";

const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.smartcampus.app";
const APP_STORE_URL = "https://apps.apple.com/search?term=SmartCampus";

type Props = {
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  isOpen: boolean;
  toggleOpen: () => void;
  role: UserRole;
};

export function Sidebar({ activePage, setActivePage, isOpen, toggleOpen, role }: Props) {
  const { unreadNotifications, resolvedTheme, setTheme, language } = useAppContext();
  const labels = navLabels[language];
  const sidebarItems = sidebarItemsByRole[role];
  return (
    <>
      <button
        onClick={toggleOpen}
        className="fixed left-3 top-3 z-50 rounded-lg border border-[#E2E8F0] bg-white p-2 sm:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <aside
        className={`fixed left-0 top-0 z-40 flex h-screen w-[260px] flex-col border-r border-[#E9EEF7] bg-[#FFFFFF] px-4 py-5 transition-transform duration-300 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } sm:translate-x-0 md:translate-x-0 lg:translate-x-0`}
      >
        <div className="mb-5 flex h-14 items-center gap-2">
          <img src={smartLogo} alt="SmartCampus" className="h-9 w-9 rounded-xl object-cover" />
          <span className="text-[25px] font-bold text-[#1E293B]">SmartCampus</span>
        </div>

        <nav className="space-y-1.5">
          {sidebarItems.map(({ id, icon: Icon, badge }) => (
            <button
              key={id}
              onClick={() => {
                setActivePage(id);
                if (window.innerWidth < 1024) {
                  toggleOpen();
                }
              }}
              className={`relative flex h-11 w-full items-center justify-between rounded-[10px] px-3 text-[14px] font-medium transition ${
                activePage === id
                  ? "bg-[#EFF6FF] text-[#3B82F6]"
                  : "text-[#64748B] hover:bg-[#F8FAFC]"
              }`}
            >
              <span className="flex items-center gap-[10px]">
                <Icon className="h-[18px] w-[18px]" />
                {labels[id]}
              </span>
              {(id === "notifications" ? unreadNotifications : badge) ? (
                <span className="absolute right-2 top-2 flex h-4 w-4 items-center justify-center rounded-full bg-[#EF4444] text-[10px] text-white">
                  {id === "notifications" ? unreadNotifications : badge}
                </span>
              ) : null}
            </button>
          ))}
        </nav>

        <div className="mt-auto space-y-3">
          <div
            role="link"
            tabIndex={0}
            className="cursor-pointer rounded-2xl bg-[#F8FAFC] p-3 outline-none ring-[#3B82F6] transition hover:bg-[#EFF6FF] focus-visible:ring-2"
            onClick={() => (isWebView() ? openExternalUrl(PLAY_STORE_URL) : window.open(PLAY_STORE_URL, "_blank", "noopener,noreferrer"))}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                if (isWebView()) openExternalUrl(PLAY_STORE_URL);
                else window.open(PLAY_STORE_URL, "_blank", "noopener,noreferrer");
              }
            }}
          >
            <div className="mb-1.5 flex items-center gap-2 text-[#3B82F6]">
              <Smartphone className="h-4 w-4" />
              <p className="text-[13px] font-semibold text-[#1E293B]">{mobileBlockTitle[language]}</p>
            </div>
            <p className="text-[12px] text-[#64748B]">{mobileBlockSubtitle[language]}</p>
            <div className="mt-3 flex gap-2">
              <a
                href={APP_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex flex-1 items-center justify-center rounded-lg border px-2 py-1.5 text-[11px] hover:opacity-90 ${resolvedTheme === "dark" ? "border-[#334155] bg-[#1E293B] text-white" : "border-[#CBD5E1] bg-[#E2E8F0] text-[#1E293B]"}`}
                onClick={(e) => e.stopPropagation()}
              >
                <img src={appStoreIcon} alt="App Store" className="h-4 w-auto" />
              </a>
              <a
                href={PLAY_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className={`flex flex-1 items-center justify-center rounded-lg border px-2 py-1.5 text-[11px] hover:opacity-90 ${resolvedTheme === "dark" ? "border-[#334155] bg-[#1E293B] text-white" : "border-[#CBD5E1] bg-[#E2E8F0] text-[#1E293B]"}`}
                onClick={(e) => e.stopPropagation()}
              >
                <img src={googlePlayIcon} alt="Google Play" className="h-4 w-auto" />
              </a>
            </div>
            <a
              href={PLAY_STORE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 flex w-full items-center justify-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-2 py-1 text-[11px] text-[#64748B] hover:bg-[#F8FAFC]"
              onClick={(e) => e.stopPropagation()}
            >
              <Download className="h-3 w-3" />
              {downloadLabel[language]}
            </a>
          </div>
          <div className="rounded-full border border-[#E2E8F0] bg-[#F8FAFC] p-1">
            <div className="grid grid-cols-2 gap-1">
              <button
                className={`flex h-10 items-center justify-center rounded-full ${resolvedTheme === "light" ? "bg-white shadow-sm" : "text-[#64748B]"}`}
                onClick={() => setTheme("light")}
                aria-label="Светлая тема"
              >
                <Sun className="h-5 w-5" />
              </button>
              <button
                className={`flex h-10 items-center justify-center rounded-full ${resolvedTheme === "dark" ? "bg-[#1E293B] text-white shadow-sm" : "text-[#64748B]"}`}
                onClick={() => setTheme("dark")}
                aria-label="Тёмная тема"
              >
                <Moon className="h-5 w-5" />
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
