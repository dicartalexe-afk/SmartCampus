import { Bell, CheckCircle2, XCircle } from "lucide-react";
import type { ToastMessage } from "../types";

type Props = {
  toasts: ToastMessage[];
};

export function ToastContainer({ toasts }: Props) {
  return (
    <div className="fixed bottom-5 right-5 z-[120] flex w-[min(420px,calc(100vw-2rem))] flex-col gap-3">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="alert"
          className={`flex gap-3 rounded-xl border px-4 py-3 shadow-xl animate-[slideIn_.2s_ease] ${
            toast.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : toast.type === "error"
                ? "border-red-200 bg-red-50 text-red-900"
                : "border-blue-200 bg-white text-[#1E293B]"
          }`}
        >
          <span className="mt-0.5 shrink-0">
            {toast.type === "success" ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600" />
            ) : toast.type === "error" ? (
              <XCircle className="h-5 w-5 text-red-600" />
            ) : (
              <Bell className="h-5 w-5 text-[#3B82F6]" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            {toast.title ? <p className="text-[14px] font-semibold leading-tight">{toast.title}</p> : null}
            <p className={`text-[13px] leading-snug ${toast.title ? "mt-1 text-[#64748B]" : "font-medium"}`}>{toast.text}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
