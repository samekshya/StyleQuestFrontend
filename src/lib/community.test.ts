import { describe, expect, it, vi, beforeEach } from "vitest";
import type { AxiosRequestConfig, AxiosResponse } from "axios";
import api from "./api";
import {
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  deleteCommunityPost,
  fetchCommunityFeed,
  fetchPublishableOutfits,
  newClientRequestId,
  publishCommunityPost,
  toCommunityError,
} from "./community";
import { makeFile } from "@/test/setup";

/**
 * These run against the real shared Axios instance, interceptors included, with
 * only the adapter replaced. That is deliberate: the CSRF header and the
 * multipart body are produced by that instance's configuration, so stubbing it
 * out would test nothing.
 */
const sentRequests: AxiosRequestConfig[] = [];

const stubAdapter = (
  respond: (config: AxiosRequestConfig) => Partial<AxiosResponse>
) => {
  api.defaults.adapter = (async (config: AxiosRequestConfig) => {
    sentRequests.push(config);
    const result = respond(config);
    const response = {
      data: result.data ?? {},
      status: result.status ?? 200,
      statusText: "OK",
      headers: {},
      config,
    } as AxiosResponse;
    if (response.status >= 400) {
      const error = new Error("Request failed") as Error & {
        isAxiosError: boolean;
        response: AxiosResponse;
        config: AxiosRequestConfig;
      };
      error.isAxiosError = true;
      error.response = response;
      error.config = config;
      throw error;
    }
    return response;
  }) as typeof api.defaults.adapter;
};

const samplePost = (overrides: Record<string, unknown> = {}) => ({
  id: "post-1",
  image: { url: "https://res.cloudinary.com/demo/a.jpg", width: 1200, height: 1500 },
  caption: "Layered for a cold morning",
  occasion: "casual",
  createdAt: "2026-07-20T09:15:00.000Z",
  author: { displayName: "Sam", avatarUrl: null },
  outfit: { name: "Winter layers", items: [{ name: "Coat", category: "Outerwear", color: "camel" }] },
  isOwner: true,
  ...overrides,
});

beforeEach(() => {
  sentRequests.length = 0;
  // The csrf-token cookie the backend sets; getCsrfToken() reads it from here.
  document.cookie = "csrf-token=csrf-abc123";
});

describe("publishCommunityPost", () => {
  const validInput = {
    outfitId: "68f0c0ffee0123456789abcd",
    image: makeFile("ootd.jpg", "image/jpeg", 1024),
    clientRequestId: "11111111-2222-4333-8444-555555555555",
    consentToShare: true as const,
    caption: "Layered for a cold morning",
    occasion: "casual" as const,
  };

  it("sends the outfit id it was given, not a substituted one", async () => {
    stubAdapter(() => ({ status: 201, data: { post: samplePost(), alreadyPublished: false } }));

    await publishCommunityPost(validInput);

    const body = sentRequests[0].data as FormData;
    expect(body.get("outfitId")).toBe("68f0c0ffee0123456789abcd");
  });

  it("posts multipart form data without a hand-written Content-Type or boundary", async () => {
    stubAdapter(() => ({ status: 201, data: { post: samplePost(), alreadyPublished: false } }));

    await publishCommunityPost(validInput);

    const config = sentRequests[0];
    // The body must still be FormData when it reaches the adapter: if the
    // instance's JSON default were left in place Axios would serialise it and
    // the photograph would be lost.
    expect(config.data).toBeInstanceOf(FormData);

    const headers = (config.headers as unknown as { toJSON: () => Record<string, string> }).toJSON();
    const contentType = headers["Content-Type"] ?? headers["content-type"];
    // Absent, so the browser writes multipart/form-data with its own boundary.
    expect(contentType).toBeUndefined();
    expect(JSON.stringify(headers)).not.toContain("boundary");
  });

  it("includes only the six contract fields and no client-supplied identity", async () => {
    stubAdapter(() => ({ status: 201, data: { post: samplePost(), alreadyPublished: false } }));

    await publishCommunityPost(validInput);

    const body = sentRequests[0].data as FormData;
    expect(Array.from(body.keys()).sort()).toEqual(
      ["caption", "clientRequestId", "consentToShare", "image", "occasion", "outfitId"]
    );
    for (const forbidden of ["userId", "author", "imageUrl", "publicId", "isOwner", "outfitSnapshot"]) {
      expect(body.get(forbidden)).toBeNull();
    }
    expect(body.get("image")).toBeInstanceOf(File);
    expect(body.get("consentToShare")).toBe("true");
  });

  it("omits optional fields that were not supplied", async () => {
    stubAdapter(() => ({ status: 201, data: { post: samplePost(), alreadyPublished: false } }));

    await publishCommunityPost({
      outfitId: validInput.outfitId,
      image: validInput.image,
      clientRequestId: validInput.clientRequestId,
      consentToShare: true,
    });

    const body = sentRequests[0].data as FormData;
    expect(body.get("caption")).toBeNull();
    expect(body.get("occasion")).toBeNull();
  });

  it("sends cookies and the CSRF header on this state-changing request", async () => {
    stubAdapter(() => ({ status: 201, data: { post: samplePost(), alreadyPublished: false } }));

    await publishCommunityPost(validInput);

    const config = sentRequests[0];
    expect(config.withCredentials).toBe(true);
    const headers = (config.headers as unknown as { toJSON: () => Record<string, string> }).toJSON();
    expect(headers["X-CSRF-Token"]).toBe("csrf-abc123");
  });

  it("addresses the documented endpoint without doubling the /api prefix", async () => {
    stubAdapter(() => ({ status: 201, data: { post: samplePost(), alreadyPublished: false } }));

    await publishCommunityPost(validInput);

    const { baseURL, url } = sentRequests[0];
    expect(`${baseURL}${url}`).toBe("http://localhost:5000/api/community/posts");
    expect(`${baseURL}${url}`).not.toContain("/api/api");
  });

  it("treats HTTP 200 with alreadyPublished: true as a success", async () => {
    stubAdapter(() => ({ status: 200, data: { post: samplePost(), alreadyPublished: true } }));

    const result = await publishCommunityPost(validInput);

    expect(result.alreadyPublished).toBe(true);
    expect(result.post.id).toBe("post-1");
  });

  it("preserves the backend error message and code instead of swallowing them", async () => {
    stubAdapter(() => ({
      status: 429,
      data: { error: { code: "RATE_LIMIT_EXCEEDED", message: "Too many posts for now." } },
    }));

    const error = await publishCommunityPost(validInput).catch((err) => err);
    const parsed = toCommunityError(error, "fallback that must not be used");

    expect(parsed.code).toBe("RATE_LIMIT_EXCEEDED");
    expect(parsed.message).toBe("Too many posts for now.");
    expect(parsed.status).toBe(429);
  });
});

describe("fetchCommunityFeed", () => {
  it("defaults to a page size of 12 and never asks for more than 24", async () => {
    stubAdapter(() => ({ data: { posts: [], pagination: { page: 1, limit: 12, total: 0, totalPages: 0, hasNextPage: false } } }));

    await fetchCommunityFeed();
    expect(sentRequests[0].url).toContain(`limit=${DEFAULT_PAGE_SIZE}`);

    await fetchCommunityFeed({ page: 2, limit: 500 });
    expect(sentRequests[1].url).toContain(`limit=${MAX_PAGE_SIZE}`);
    expect(sentRequests[1].url).toContain("page=2");
  });

  it("throws on failure rather than returning an empty feed", async () => {
    stubAdapter(() => ({
      status: 503,
      data: { error: { code: "COMMUNITY_FEED_FAILED", message: "The feed is unavailable." } },
    }));

    await expect(fetchCommunityFeed()).rejects.toBeTruthy();
  });

  it("rejects a malformed payload instead of rendering it", async () => {
    stubAdapter(() => ({ data: { posts: [{ id: "" }], pagination: {} } }));

    const error = await fetchCommunityFeed().catch((err) => err);
    expect(toCommunityError(error, "fallback").code).toBe("INVALID_SERVER_RESPONSE");
  });
});

describe("deleteCommunityPost", () => {
  it("calls the documented endpoint with the CSRF header", async () => {
    stubAdapter(() => ({ data: { success: true, id: "post-1" } }));

    const result = await deleteCommunityPost("post-1");

    expect(result).toEqual({ success: true, id: "post-1" });
    expect(sentRequests[0].method).toBe("delete");
    expect(sentRequests[0].url).toBe("/community/posts/post-1");
    const headers = (sentRequests[0].headers as unknown as { toJSON: () => Record<string, string> }).toJSON();
    expect(headers["X-CSRF-Token"]).toBe("csrf-abc123");
  });
});

describe("fetchPublishableOutfits", () => {
  it("returns only outfits the backend considers saved, merged across both lists", async () => {
    stubAdapter((config) => ({
      data: config.url?.includes("/saved")
        ? [{ _id: "outfit-fav", name: "Winter layers", occasion: "office", items: [1, 2] }]
        : [{ _id: "outfit-worn", name: "Gym kit", occasion: "gym", items: [1] }],
    }));

    const outfits = await fetchPublishableOutfits();

    expect(outfits.map((o) => o.id).sort()).toEqual(["outfit-fav", "outfit-worn"]);
    // Legacy occasion values are normalised to the canonical vocabulary.
    expect(outfits.find((o) => o.id === "outfit-fav")?.occasion).toBe("work");
    expect(outfits.find((o) => o.id === "outfit-worn")?.occasion).toBe("active");
  });
});

describe("newClientRequestId", () => {
  it("produces a distinct RFC 4122 v4 id each time", () => {
    const a = newClientRequestId();
    const b = newClientRequestId();
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    expect(a).not.toBe(b);
  });

  it("falls back safely when crypto.randomUUID is unavailable", () => {
    const original = crypto.randomUUID;
    // @ts-expect-error - deliberately removing it for this test
    crypto.randomUUID = undefined;
    try {
      expect(newClientRequestId()).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
      );
    } finally {
      crypto.randomUUID = original;
    }
  });
});

describe("vi placeholder", () => {
  it("keeps vi imported for adapter typing", () => {
    expect(vi).toBeDefined();
  });
});
