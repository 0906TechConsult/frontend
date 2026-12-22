const DISPOSABLE_DOMAINS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "test.com",
  "invalid.com",
  "mailinator.com",
  "tempmail.com",
  "10minutemail.com",
  "guerrillamail.com",
  "yopmail.com",
  "trashmail.com",
  "fakeinbox.com",
]);

export function validateStrictEmail(raw: string): string | null {
  const email = raw.trim().toLowerCase();
  if (!email) return "Please enter your email address.";
  if (!/^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,24}$/.test(email)) {
    return "Please enter a valid email address (e.g. name@company.com).";
  }
  const [local, host] = email.split("@");
  if (!local || local.length < 2 || !host || host.includes("..")) {
    return "Please enter a valid email address.";
  }
  if (DISPOSABLE_DOMAINS.has(host)) {
    return "Please use a genuine business or personal email address.";
  }
  return null;
}

export function validateStrictPhone(
  raw: string,
  required = false
): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return required ? "Please enter a valid phone or WhatsApp number." : null;
  }
  const cleaned = trimmed.replace(/[\s\-().]/g, "");
  if (!/^\+?[0-9]{10,15}$/.test(cleaned)) {
    return "Enter a valid phone number (10–15 digits, e.g. +234 808 639 2101).";
  }
  const digits = cleaned.startsWith("+") ? cleaned.slice(1) : cleaned;
  if (
    /^(\d)\1+$/.test(digits) ||
    "01234567890123456789".includes(digits) ||
    "98765432109876543210".includes(digits)
  ) {
    return "Please enter a genuine phone or WhatsApp number.";
  }
  return null;
}
