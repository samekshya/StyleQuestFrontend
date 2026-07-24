// SECURITY: XSS sanitization - strips HTML from any user-originated or
// AI-originated string before it is rendered. React already escapes JSX text,
// so this is defence in depth: it also protects any future use of
// dangerouslySetInnerHTML and neutralises payloads stored via the API.
import DOMPurify from "dompurify";

export const sanitize = (dirty: string): string => {
  if (typeof window === "undefined") return dirty; // SSR guard
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: [], // strip ALL HTML - plain text only
    ALLOWED_ATTR: [],
  });
};

// For content that needs basic formatting (bold, italic only):
export const sanitizeRich = (dirty: string): string => {
  if (typeof window === "undefined") return dirty;
  return DOMPurify.sanitize(dirty, {
    ALLOWED_TAGS: ["b", "i", "em", "strong"],
    ALLOWED_ATTR: [],
  });
};
