/** Works on HTTP and in older WebViews (crypto.randomUUID needs HTTPS). */
export function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    try {
      return crypto.randomUUID();
    } catch {
      /* insecure context (http://) */
    }
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}
