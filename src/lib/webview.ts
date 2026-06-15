/** Detect Android WebView / MIT App Inventor WebViewer and similar in-app browsers. */
export function isWebView(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }

  const ua = navigator.userAgent || "";
  const isAndroidWebView =
    /Android/i.test(ua) && (/wv\)/i.test(ua) || /Version\/[\d.]+.*Chrome/i.test(ua));
  const isIosWebView = /iPhone|iPad|iPod/i.test(ua) && !/Safari/i.test(ua);
  const hasAppInventorBridge =
    typeof (window as Window & { AppInventor?: unknown }).AppInventor !== "undefined";

  return isAndroidWebView || isIosWebView || hasAppInventorBridge;
}

export function openExternalUrl(url: string): void {
  try {
    window.location.assign(url);
  } catch {
    window.open(url, "_self");
  }
}
