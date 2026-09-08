// crypto.randomUUID() is only available in "secure contexts" (https/localhost).
// Testing over plain http (e.g. a phone on the same wifi hitting http://192.168.x.x)
// would otherwise throw. This falls back to a good-enough random id.
export function uid() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    try {
      return crypto.randomUUID();
    } catch {
      // fall through to the manual version below
    }
  }
  return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
}
