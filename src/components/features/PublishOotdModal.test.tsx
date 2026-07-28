import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PublishOotdModal } from "./PublishOotdModal";
import { makeFile, objectUrls } from "@/test/setup";
import type { PublishableOutfit } from "@/lib/community";

const publishCommunityPost = vi.fn();

vi.mock("@/lib/community", async () => {
  const actual = await vi.importActual<typeof import("@/lib/community")>(
    "@/lib/community"
  );
  return {
    ...actual,
    publishCommunityPost: (...args: unknown[]) => publishCommunityPost(...args),
    // The composer is always opened with a locked outfit in these tests, so the
    // saved-outfit lists are never requested.
    fetchPublishableOutfits: vi.fn().mockResolvedValue([]),
  };
});

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const lockedOutfit: PublishableOutfit = {
  id: "outfit-real-123",
  name: "Winter layers",
  occasion: "work",
  itemCount: 3,
  source: "favourite",
};

const publishedPost = {
  id: "post-1",
  image: { url: "https://res.cloudinary.com/demo/a.jpg", width: 1200, height: 1500 },
  caption: null,
  occasion: "work",
  createdAt: "2026-07-20T09:15:00.000Z",
  author: { displayName: "Sam", avatarUrl: null },
  outfit: { name: "Winter layers", items: [] },
  isOwner: true,
};

/**
 * Renders the composer and waits for it to move focus into the dialog, which it
 * does on the next animation frame. Waiting here is not cosmetic: without it a
 * test can start typing before that frame runs and have its keystrokes land on
 * the dialog container instead of the field.
 */
const renderComposer = async (onPublished = vi.fn(), onClose = vi.fn()) => {
  const result = render(
    <PublishOotdModal
      isOpen
      outfit={lockedOutfit}
      onClose={onClose}
      onPublished={onPublished}
    />
  );
  await waitFor(() => expect(screen.getByRole("dialog")).toHaveFocus());
  return { ...result, onPublished, onClose };
};

const selectPhoto = async (
  user: ReturnType<typeof userEvent.setup>,
  file = makeFile("ootd.jpg", "image/jpeg", 1024),
  control: RegExp = /choose from device/i
) => {
  const input = screen.getByLabelText(control) as HTMLInputElement;
  await user.upload(input, file);
  return file;
};

const publishButton = () =>
  screen.getByRole("button", { name: /publish to community/i });

beforeEach(() => {
  publishCommunityPost.mockReset();
});

describe("photo selection", () => {
  it("exposes separate camera and gallery controls that accept JPEG, PNG and WebP", async () => {
    await renderComposer();

    const camera = screen.getByLabelText(/take photo/i) as HTMLInputElement;
    const gallery = screen.getByLabelText(/choose from device/i) as HTMLInputElement;

    expect(camera.accept).toBe("image/jpeg,image/png,image/webp");
    expect(gallery.accept).toBe("image/jpeg,image/png,image/webp");
    // Only the camera control asks the device for a live capture.
    expect(camera.getAttribute("capture")).toBe("environment");
    expect(gallery.hasAttribute("capture")).toBe(false);
  });

  it("states the accepted formats and the size limit next to the controls", async () => {
    await renderComposer();
    expect(
      screen.getByText(/JPEG, PNG or WebP, up to 5 MB/i)
    ).toBeInTheDocument();
  });

  it("rejects a file over 5 MB before any request is made", async () => {
    const user = userEvent.setup();
    await renderComposer();

    await selectPhoto(user, makeFile("huge.jpg", "image/jpeg", 6 * 1024 * 1024));

    expect(await screen.findByText(/must be 5 MB or smaller/i)).toBeInTheDocument();
    expect(publishCommunityPost).not.toHaveBeenCalled();
  });

  it("does not upload on selection - only on publish", async () => {
    const user = userEvent.setup();
    await renderComposer();

    await selectPhoto(user);

    expect(await screen.findByAltText(/preview of the photo/i)).toBeInTheDocument();
    expect(publishCommunityPost).not.toHaveBeenCalled();
  });

  it("revokes the preview URL when the photo is replaced and when it is removed", async () => {
    const user = userEvent.setup();
    await renderComposer();

    await selectPhoto(user);
    await waitFor(() => expect(objectUrls.created).toHaveLength(1));
    const first = objectUrls.created[0];

    await selectPhoto(user, makeFile("second.png", "image/png", 2048));
    await waitFor(() => expect(objectUrls.revoked).toContain(first));

    await user.click(screen.getByRole("button", { name: /remove photo/i }));
    await waitFor(() => {
      expect(objectUrls.revoked).toHaveLength(objectUrls.created.length);
    });
  });

  it("revokes the preview URL when the composer unmounts", async () => {
    const user = userEvent.setup();
    const { unmount } = await renderComposer();

    await selectPhoto(user);
    await waitFor(() => expect(objectUrls.created).toHaveLength(1));

    unmount();
    expect(objectUrls.revoked).toEqual(objectUrls.created);
  });
});

describe("publish gating", () => {
  it("keeps Publish disabled until a photo, a saved outfit and consent are all present", async () => {
    const user = userEvent.setup();
    await renderComposer();

    expect(publishButton()).toBeDisabled();

    await selectPhoto(user);
    expect(publishButton()).toBeDisabled(); // consent still missing

    await user.click(screen.getByRole("checkbox"));
    await waitFor(() => expect(publishButton()).toBeEnabled());
  });

  it("requires consent, using the exact agreed wording", async () => {
    const user = userEvent.setup();
    await renderComposer();

    expect(
      screen.getByText(
        "I understand that my photo, display name, caption and outfit summary will be visible to logged-in StyleQuest Community members."
      )
    ).toBeInTheDocument();

    await selectPhoto(user);
    const consent = screen.getByRole("checkbox");
    await user.click(consent);
    await user.click(consent); // unticked again
    expect(publishButton()).toBeDisabled();
  });

  it("caps the caption at 300 characters and counts them", async () => {
    const user = userEvent.setup();
    await renderComposer();

    const caption = screen.getByRole("textbox", {
      name: /caption/i,
    }) as HTMLTextAreaElement;
    expect(caption.maxLength).toBe(300);

    await user.type(caption, "Layered for a cold morning");
    // The counter is wired to the textarea with aria-describedby, so asserting
    // on the accessible description checks the count and the wiring at once.
    expect(caption).toHaveAccessibleDescription(/26 of 300 characters used/);
  });
});

describe("publishing", () => {
  const readyToPublish = async (user: ReturnType<typeof userEvent.setup>) => {
    await selectPhoto(user);
    await user.click(screen.getByRole("checkbox"));
    await waitFor(() => expect(publishButton()).toBeEnabled());
  };

  it("submits the locked outfit's real id", async () => {
    publishCommunityPost.mockResolvedValue({ post: publishedPost, alreadyPublished: false });
    const user = userEvent.setup();
    await renderComposer();

    await readyToPublish(user);
    await user.click(publishButton());

    await waitFor(() => expect(publishCommunityPost).toHaveBeenCalledTimes(1));
    expect(publishCommunityPost.mock.calls[0][0].outfitId).toBe("outfit-real-123");
  });

  it("produces one request when Publish is double-clicked", async () => {
    let resolvePublish: (value: unknown) => void = () => {};
    publishCommunityPost.mockImplementation(
      () => new Promise((resolve) => { resolvePublish = resolve; })
    );
    const user = userEvent.setup();
    await renderComposer();

    await readyToPublish(user);
    const button = publishButton();
    await user.dblClick(button);

    expect(publishCommunityPost).toHaveBeenCalledTimes(1);
    resolvePublish({ post: publishedPost, alreadyPublished: false });
  });

  it("reuses the same clientRequestId when the same attempt is retried", async () => {
    publishCommunityPost.mockRejectedValueOnce(new Error("network died"));
    publishCommunityPost.mockResolvedValueOnce({ post: publishedPost, alreadyPublished: true });
    const user = userEvent.setup();
    await renderComposer();

    await readyToPublish(user);
    await user.click(publishButton());
    await waitFor(() => expect(publishCommunityPost).toHaveBeenCalledTimes(1));

    // The photo and the form are still there, so the retry is the same attempt.
    await waitFor(() => expect(publishButton()).toBeEnabled());
    await user.click(publishButton());
    await waitFor(() => expect(publishCommunityPost).toHaveBeenCalledTimes(2));

    const firstId = publishCommunityPost.mock.calls[0][0].clientRequestId;
    const secondId = publishCommunityPost.mock.calls[1][0].clientRequestId;
    expect(firstId).toBeTruthy();
    expect(secondId).toBe(firstId);
  });

  it("mints a new clientRequestId once a post is confirmed and a new one is started", async () => {
    publishCommunityPost.mockResolvedValue({ post: publishedPost, alreadyPublished: false });
    const user = userEvent.setup();
    await renderComposer();

    await readyToPublish(user);
    await user.click(publishButton());
    await waitFor(() => expect(publishCommunityPost).toHaveBeenCalledTimes(1));

    await selectPhoto(user, makeFile("second.png", "image/png", 2048));
    await waitFor(() => expect(publishButton()).toBeEnabled());
    await user.click(publishButton());
    await waitFor(() => expect(publishCommunityPost).toHaveBeenCalledTimes(2));

    expect(publishCommunityPost.mock.calls[1][0].clientRequestId).not.toBe(
      publishCommunityPost.mock.calls[0][0].clientRequestId
    );
  });

  it("treats an idempotent replay (200, alreadyPublished) as a success", async () => {
    publishCommunityPost.mockResolvedValue({ post: publishedPost, alreadyPublished: true });
    const onPublished = vi.fn();
    const user = userEvent.setup();
    await renderComposer(onPublished);

    await readyToPublish(user);
    await user.click(publishButton());

    await waitFor(() => expect(onPublished).toHaveBeenCalledTimes(1));
    expect(onPublished.mock.calls[0][0].alreadyPublished).toBe(true);
    expect(onPublished.mock.calls[0][0].post.id).toBe("post-1");
  });

  it("revokes the preview URL once publication succeeds", async () => {
    publishCommunityPost.mockResolvedValue({ post: publishedPost, alreadyPublished: false });
    const user = userEvent.setup();
    await renderComposer();

    await readyToPublish(user);
    await user.click(publishButton());

    await waitFor(() => expect(objectUrls.revoked).toEqual(objectUrls.created));
  });

  it("keeps the composer open and reports the failure without publishing anything", async () => {
    publishCommunityPost.mockRejectedValue(
      Object.assign(new Error("failed"), {
        isAxiosError: true,
        response: {
          status: 503,
          data: { error: { code: "MEDIA_UPLOAD_FAILED", message: "Upload service is down." } },
        },
      })
    );
    const onPublished = vi.fn();
    const user = userEvent.setup();
    await renderComposer(onPublished);

    await readyToPublish(user);
    await user.click(publishButton());

    // No post is reported to the feed, so no card can be invented from it.
    await waitFor(() => {
      expect(screen.getByText(/photo service is unavailable/i)).toBeInTheDocument();
    });
    expect(onPublished).not.toHaveBeenCalled();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
    // The chosen photograph survives so the attempt can be retried as-is.
    expect(screen.getByAltText(/preview of the photo/i)).toBeInTheDocument();
  });
});
