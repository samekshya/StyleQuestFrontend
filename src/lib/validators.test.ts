import { describe, expect, it } from "vitest";
import { communityPublishSchema, validateCommunityImage } from "./validators";
import { CAPTION_MAX_LENGTH, MAX_IMAGE_BYTES } from "./community";
import { makeFile } from "@/test/setup";

describe("validateCommunityImage", () => {
  it.each([
    ["JPEG", "ootd.jpg", "image/jpeg"],
    ["PNG", "ootd.png", "image/png"],
    ["WebP", "ootd.webp", "image/webp"],
  ])("accepts a %s photograph", (_label, name, type) => {
    expect(validateCommunityImage(makeFile(name, type, 2 * 1024 * 1024))).toBeNull();
  });

  it.each([
    ["GIF", "image/gif"],
    ["SVG", "image/svg+xml"],
    ["PDF", "application/pdf"],
  ])("rejects a %s", (_label, type) => {
    expect(validateCommunityImage(makeFile("file", type, 1024))).toMatch(
      /JPEG, PNG and WebP/
    );
  });

  it("rejects a file over 5 MB", () => {
    const oversized = makeFile("huge.jpg", "image/jpeg", MAX_IMAGE_BYTES + 1);
    expect(validateCommunityImage(oversized)).toMatch(/5 MB or smaller/);
  });

  it("accepts a file exactly at the 5 MB limit", () => {
    expect(validateCommunityImage(makeFile("edge.jpg", "image/jpeg", MAX_IMAGE_BYTES))).toBeNull();
  });

  it("reports a missing photograph", () => {
    expect(validateCommunityImage(null)).toMatch(/Add a photo/);
  });
});

describe("communityPublishSchema", () => {
  const valid = {
    outfitId: "68f0c0ffee0123456789abcd",
    consentToShare: true as const,
  };

  it("accepts a caption of exactly 300 characters", () => {
    const result = communityPublishSchema.safeParse({
      ...valid,
      caption: "a".repeat(CAPTION_MAX_LENGTH),
    });
    expect(result.success).toBe(true);
  });

  it("rejects a caption over 300 characters", () => {
    const result = communityPublishSchema.safeParse({
      ...valid,
      caption: "a".repeat(CAPTION_MAX_LENGTH + 1),
    });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toMatch(/300 characters or fewer/);
  });

  it("requires consent", () => {
    const result = communityPublishSchema.safeParse({ ...valid, consentToShare: false });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].path).toEqual(["consentToShare"]);
  });

  it("requires an outfit id", () => {
    const result = communityPublishSchema.safeParse({ ...valid, outfitId: "" });
    expect(result.success).toBe(false);
    expect(result.error?.issues[0].message).toMatch(/saved outfits/);
  });

  it("rejects an occasion outside the canonical vocabulary", () => {
    expect(
      communityPublishSchema.safeParse({ ...valid, occasion: "brunch" }).success
    ).toBe(false);
    expect(
      communityPublishSchema.safeParse({ ...valid, occasion: "casual" }).success
    ).toBe(true);
  });
});
