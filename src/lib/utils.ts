export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const formatDateShort = (dateString: string): string => {
  const date = new Date(dateString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
};

/**
 * formatDate for values that arrived over the network. Returns null instead of
 * the string "Invalid Date" when the input cannot be parsed, so a caller can
 * omit the date entirely rather than print something meaningless.
 */
export const formatDateSafe = (dateString: string): string | null => {
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
};

export const truncate = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + "...";
};

export const capitalise = (text: string): string => {
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

/**
 * Never throws: a missing/blank name (e.g. a user payload that omits the
 * field) falls back to `fallback` instead of crashing on .split() of
 * undefined.
 */
export const getInitials = (name?: string | null, fallback = "?"): string => {
  const initials = (name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
  return initials || fallback;
};

export const formatConfidence = (score: number): string => {
  return `${Math.round(score)}%`;
};

export const cn = (
  ...classes: (string | undefined | null | false)[]
): string => {
  return classes.filter(Boolean).join(" ");
};

export const slugify = (text: string): string => {
  return text
    .toLowerCase()
    .replace(/\s+/g, "-")
    .replace(/[^\w-]+/g, "");
};

export const getOccasionColour = (occasion: string): string => {
  const map: Record<string, string> = {
    casual: "emerald",
    work: "sapphire",
    formal: "sapphire",
    "date-night": "ruby",
    outdoor: "teal",
    gym: "teal",
  };
  return map[occasion.toLowerCase()] || "default";
};
