// One place that turns anything thrown by an API call into a safe, showable
// error. The backend speaks two dialects: the Community envelope
//   { error: { code, message, fields } }
// and the older auth/validator shape
//   { success, message, errors: [{ msg, path }] }
// Both collapse into ParsedApiError here, so pages and hooks never have to dig
// through `err.response.data` by hand again.
//
// SECURITY: only strings the backend deliberately sent are surfaced. Local
// JavaScript errors are replaced with a generic message so internals (stack
// traces, property names, library text) are never shown to a user, and every
// message is length-capped so a hostile or oversized payload cannot flood the
// UI. Rendering is still expected to go through sanitize() as usual.
import axios from "axios";

export type ApiErrorFields = Record<string, string>;

export interface ParsedApiError {
  // HTTP status, or null when the request never reached the server.
  status: number | null;
  // Stable backend code when there is one, otherwise a client-side code below.
  code: string;
  message: string;
  // Field name -> message. Empty when the failure is not field-specific.
  fields: ApiErrorFields;
}

// Client-side codes. They are deliberately distinct from any backend code so a
// caller can tell "the server refused" from "we never got an answer".
export const NETWORK_ERROR = "NETWORK_ERROR";
export const TIMEOUT_ERROR = "TIMEOUT_ERROR";
export const REQUEST_CANCELLED = "REQUEST_CANCELLED";
export const INVALID_SERVER_RESPONSE = "INVALID_SERVER_RESPONSE";
export const UNKNOWN_ERROR = "UNKNOWN_ERROR";

export const GENERIC_ERROR_MESSAGE = "Something went wrong. Please try again.";
const NETWORK_ERROR_MESSAGE =
  "Cannot reach StyleQuest right now. Check your connection and try again.";
const TIMEOUT_ERROR_MESSAGE = "That took too long. Please try again.";
const CANCELLED_MESSAGE = "Request cancelled.";

// Defensive caps: a message is a sentence, and `fields` maps a form's inputs.
const MESSAGE_MAX_LENGTH = 300;
const FIELD_NAME_MAX_LENGTH = 64;
const MAX_FIELDS = 20;

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// Accepts a value only if it is a non-empty string; truncates rather than
// trusting the length of anything that arrived over the network.
const readMessage = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return trimmed.length > MESSAGE_MAX_LENGTH
    ? `${trimmed.slice(0, MESSAGE_MAX_LENGTH)}...`
    : trimmed;
};

const readCode = (value: unknown): string | undefined => {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed ? trimmed.slice(0, FIELD_NAME_MAX_LENGTH) : undefined;
};

// Community envelope: { fields: { outfitId: "Choose one of your saved outfits." } }
const readFields = (value: unknown): ApiErrorFields => {
  if (!isRecord(value)) return {};
  const fields: ApiErrorFields = {};
  for (const [name, message] of Object.entries(value)) {
    if (Object.keys(fields).length >= MAX_FIELDS) break;
    const text = readMessage(message);
    if (text) fields[name.slice(0, FIELD_NAME_MAX_LENGTH)] = text;
  }
  return fields;
};

// Legacy express-validator shape: [{ msg, path }] (older versions use `param`).
const readValidatorErrors = (value: unknown): ApiErrorFields => {
  if (!Array.isArray(value)) return {};
  const fields: ApiErrorFields = {};
  for (const entry of value) {
    if (Object.keys(fields).length >= MAX_FIELDS) break;
    if (!isRecord(entry)) continue;
    const name = readCode(entry.path) ?? readCode(entry.param);
    const text = readMessage(entry.msg);
    if (name && text && !(name in fields)) fields[name] = text;
  }
  return fields;
};

/**
 * Normalises any thrown value into a ParsedApiError.
 *
 * `fallbackMessage` is what the user sees when the backend sent nothing usable -
 * pass a message that fits the action being attempted ("Could not publish your
 * post."), because the alternative is a generic sentence.
 */
export const parseApiError = (
  error: unknown,
  fallbackMessage: string = GENERIC_ERROR_MESSAGE
): ParsedApiError => {
  if (axios.isCancel(error)) {
    return {
      status: null,
      code: REQUEST_CANCELLED,
      message: CANCELLED_MESSAGE,
      fields: {},
    };
  }

  if (axios.isAxiosError(error)) {
    const response = error.response;

    // No response at all: DNS failure, offline, CORS, or a timeout.
    if (!response) {
      const timedOut =
        error.code === "ECONNABORTED" || error.code === "ETIMEDOUT";
      return {
        status: null,
        code: timedOut ? TIMEOUT_ERROR : NETWORK_ERROR,
        message: timedOut ? TIMEOUT_ERROR_MESSAGE : NETWORK_ERROR_MESSAGE,
        fields: {},
      };
    }

    const status = response.status;
    const body: unknown = response.data;

    // Community envelope first, then the older { message, errors } shape.
    const envelope = isRecord(body) && isRecord(body.error) ? body.error : null;
    const code =
      readCode(envelope?.code) ??
      (isRecord(body) ? readCode(body.code) : undefined) ??
      `HTTP_${status}`;
    const message =
      readMessage(envelope?.message) ??
      (isRecord(body) ? readMessage(body.message) : undefined) ??
      (isRecord(body) ? readMessage(body.error) : undefined) ??
      fallbackMessage;
    const fields = envelope
      ? readFields(envelope.fields)
      : isRecord(body)
        ? readValidatorErrors(body.errors)
        : {};

    return { status, code, message, fields };
  }

  // A local failure (bug, aborted promise, non-Error throw). Never surface its
  // text - it is written for developers, not users.
  return {
    status: null,
    code: UNKNOWN_ERROR,
    message: fallbackMessage,
    fields: {},
  };
};

/** Shorthand for the common "just give me something to toast" case. */
export const apiErrorMessage = (
  error: unknown,
  fallbackMessage: string = GENERIC_ERROR_MESSAGE
): string => parseApiError(error, fallbackMessage).message;

/** True when the failure carries a specific backend code, e.g. OUTFIT_NOT_FOUND. */
export const isApiErrorCode = (error: unknown, code: string): boolean =>
  parseApiError(error).code === code;

/**
 * Builds a ParsedApiError for a failure the client detected itself, so callers
 * can handle "the server answered with something we cannot read" through the
 * same branch as a real API error.
 */
export const clientApiError = (
  code: string,
  message: string,
  fields: ApiErrorFields = {}
): ParsedApiError => ({ status: null, code, message, fields });
