import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, renderHook, screen, waitFor, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CommunityPostCard } from "./CommunityPostCard";
import { useCommunityFeed } from "@/hooks/useCommunityFeed";
import type { CommunityPost } from "@/types";

const deleteCommunityPost = vi.fn();
const fetchCommunityFeed = vi.fn();

vi.mock("@/lib/community", async () => {
  const actual = await vi.importActual<typeof import("@/lib/community")>(
    "@/lib/community"
  );
  return {
    ...actual,
    deleteCommunityPost: (...args: unknown[]) => deleteCommunityPost(...args),
    fetchCommunityFeed: (...args: unknown[]) => fetchCommunityFeed(...args),
  };
});

vi.mock("react-hot-toast", () => ({
  default: { success: vi.fn(), error: vi.fn() },
}));

const ownPost: CommunityPost = {
  id: "post-1",
  image: { url: "https://res.cloudinary.com/demo/a.jpg", width: 1200, height: 1500 },
  caption: "Layered for a cold morning",
  occasion: "casual",
  createdAt: "2026-07-20T09:15:00.000Z",
  author: { displayName: "Sam Patel", avatarUrl: null },
  outfit: { name: "Winter layers", items: [] },
  isOwner: true,
};

const axiosFailure = (status: number, code: string, message: string) =>
  Object.assign(new Error("failed"), {
    isAxiosError: true,
    response: { status, data: { error: { code, message } } },
  });

const emptyFeed = {
  posts: [],
  pagination: { page: 1, limit: 12, total: 0, totalPages: 0, hasNextPage: false },
};

beforeEach(() => {
  deleteCommunityPost.mockReset();
  fetchCommunityFeed.mockReset();
  fetchCommunityFeed.mockResolvedValue(emptyFeed);
});

describe("delete confirmation", () => {
  it("does not delete until the confirmation dialog is confirmed", async () => {
    const onDelete = vi.fn().mockResolvedValue(true);
    const user = userEvent.setup();

    render(<CommunityPostCard post={ownPost} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: /delete your post/i }));

    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toBeInTheDocument();
    // Opening the dialog alone must not delete anything.
    expect(onDelete).not.toHaveBeenCalled();
    // It says what will actually be removed.
    expect(
      screen.getByText(/and the photograph you uploaded will both be removed/i)
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: /^delete post$/i }));
    expect(onDelete).toHaveBeenCalledWith("post-1");
  });

  it("cancels without deleting", async () => {
    const onDelete = vi.fn().mockResolvedValue(true);
    const user = userEvent.setup();

    render(<CommunityPostCard post={ownPost} onDelete={onDelete} />);

    await user.click(screen.getByRole("button", { name: /delete your post/i }));
    await screen.findByRole("alertdialog");
    await user.click(screen.getByRole("button", { name: /cancel/i }));

    await waitFor(() =>
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument()
    );
    expect(onDelete).not.toHaveBeenCalled();
    expect(screen.getByRole("article")).toBeInTheDocument();
  });

  it("keeps the card and shows the reason when deletion fails", async () => {
    const onDelete = vi.fn().mockResolvedValue(false);
    const user = userEvent.setup();

    const { rerender } = render(
      <CommunityPostCard post={ownPost} onDelete={onDelete} />
    );

    await user.click(screen.getByRole("button", { name: /delete your post/i }));
    await screen.findByRole("alertdialog");
    await user.click(screen.getByRole("button", { name: /^delete post$/i }));

    // The dialog stays open so the same attempt can be retried.
    await waitFor(() => expect(screen.getByRole("alertdialog")).toBeInTheDocument());

    rerender(
      <CommunityPostCard
        post={ownPost}
        onDelete={onDelete}
        deleteError="The photo could not be removed right now, so your post was kept."
      />
    );

    expect(screen.getByRole("article")).toBeInTheDocument();
    expect(
      screen.getAllByText(/could not be removed right now/i).length
    ).toBeGreaterThan(0);
    expect(screen.getByRole("button", { name: /try again/i })).toBeInTheDocument();
  });

  it("disables the confirm button while the delete is running", async () => {
    let resolveDelete: (value: boolean) => void = () => {};
    const onDelete = vi.fn(
      () => new Promise<boolean>((resolve) => { resolveDelete = resolve; })
    );
    const user = userEvent.setup();

    const { rerender } = render(
      <CommunityPostCard post={ownPost} onDelete={onDelete} />
    );

    await user.click(screen.getByRole("button", { name: /delete your post/i }));
    await screen.findByRole("alertdialog");
    await user.click(screen.getByRole("button", { name: /^delete post$/i }));

    rerender(<CommunityPostCard post={ownPost} onDelete={onDelete} deleting />);

    expect(screen.getByRole("button", { name: /deleting/i })).toBeDisabled();
    resolveDelete(false);
  });
});

describe("useCommunityFeed deletion", () => {
  const renderFeed = async () => {
    const view = renderHook(() => useCommunityFeed());
    await waitFor(() => expect(view.result.current.loading).toBe(false));
    return view;
  };

  it("resolves false and keeps a per-post error when the backend refuses", async () => {
    deleteCommunityPost.mockRejectedValue(
      axiosFailure(404, "COMMUNITY_POST_NOT_FOUND", "That post is not available.")
    );
    const { result } = await renderFeed();

    let deleted: boolean | undefined;
    await act(async () => {
      deleted = await result.current.removePost("post-1");
    });

    expect(deleted).toBe(false);
    expect(result.current.deleteError?.postId).toBe("post-1");
  });

  it("gives an honest retry message for a 503 MEDIA_DELETE_FAILED", async () => {
    deleteCommunityPost.mockRejectedValue(
      axiosFailure(503, "MEDIA_DELETE_FAILED", "Cloudinary is unavailable.")
    );
    const { result } = await renderFeed();

    await act(async () => {
      await result.current.removePost("post-1");
    });

    // The backend deliberately keeps the post, so the message must say the post
    // was kept and invite a retry later - not claim the delete succeeded.
    expect(result.current.deleteError?.message).toMatch(/photo could not be removed/i);
    expect(result.current.deleteError?.message).toMatch(/your post was kept/i);
    expect(result.current.deleteError?.message).toMatch(/try again/i);
  });

  it("treats a 2xx that does not confirm the delete as a failure", async () => {
    deleteCommunityPost.mockResolvedValue({ success: false, id: "post-1" });
    const { result } = await renderFeed();

    let deleted: boolean | undefined;
    await act(async () => {
      deleted = await result.current.removePost("post-1");
    });

    expect(deleted).toBe(false);
    expect(result.current.deleteError?.message).toMatch(/could not be confirmed/i);
  });

  it("re-reads the feed from the backend after a confirmed delete", async () => {
    deleteCommunityPost.mockResolvedValue({ success: true, id: "post-1" });
    const { result } = await renderFeed();
    const callsBefore = fetchCommunityFeed.mock.calls.length;

    let deleted: boolean | undefined;
    await act(async () => {
      deleted = await result.current.removePost("post-1");
    });

    expect(deleted).toBe(true);
    expect(result.current.deleteError).toBeNull();
    // Nothing is removed locally: the server's next page is the source of truth.
    expect(fetchCommunityFeed.mock.calls.length).toBeGreaterThan(callsBefore);
  });

  it("reports a failed load as an error, never as an empty feed", async () => {
    fetchCommunityFeed.mockRejectedValue(
      axiosFailure(503, "COMMUNITY_FEED_FAILED", "The feed is unavailable.")
    );
    const { result } = await renderFeed();

    expect(result.current.error?.code).toBe("COMMUNITY_FEED_FAILED");
    expect(result.current.posts).toEqual([]);
  });
});
