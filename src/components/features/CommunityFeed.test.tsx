import React from "react";
import { describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CommunityFeed } from "./CommunityFeed";
import { clientApiError } from "@/lib/apiError";
import type { CommunityPagination, CommunityPost } from "@/types";

vi.mock("next/link", () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

const post = (overrides: Partial<CommunityPost> = {}): CommunityPost => ({
  id: "post-1",
  image: { url: "https://res.cloudinary.com/demo/a.jpg", width: 1200, height: 1500 },
  caption: "Layered for a cold morning",
  occasion: "casual",
  createdAt: "2026-07-20T09:15:00.000Z",
  author: { displayName: "Sam Patel", avatarUrl: null },
  outfit: {
    name: "Winter layers",
    items: [{ name: "Wool coat", category: "Outerwear", color: "camel" }],
  },
  isOwner: false,
  ...overrides,
});

const pagination: CommunityPagination = {
  page: 1,
  limit: 12,
  total: 1,
  totalPages: 1,
  hasNextPage: false,
};

const baseProps = {
  pagination,
  deletingId: null,
  deleteError: null,
  onRetry: vi.fn(),
  onDelete: vi.fn().mockResolvedValue(true),
  onDismissDeleteError: vi.fn(),
  onPageChange: vi.fn(),
};

describe("feed states are distinct", () => {
  it("shows a loading state and no posts, empty state or error", () => {
    render(
      <CommunityFeed {...baseProps} posts={[]} loading error={null} pagination={null} />
    );

    expect(screen.getByText(/loading the community feed/i)).toBeInTheDocument();
    expect(screen.queryByText(/no ootd posts yet/i)).not.toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("shows a genuine empty state only when the backend returned no posts", () => {
    render(<CommunityFeed {...baseProps} posts={[]} loading={false} error={null} />);

    expect(screen.getByText("No OOTD posts yet.")).toBeInTheDocument();
    expect(
      screen.getByText(
        "Be the first to share a saved outfit with the StyleQuest Community."
      )
    ).toBeInTheDocument();
    // The empty state points at a real saved-outfit journey, not a sample post.
    expect(screen.getByRole("link", { name: /saved outfits/i })).toHaveAttribute(
      "href",
      "/saved-outfits"
    );
    expect(screen.queryByRole("article")).not.toBeInTheDocument();
  });

  it("shows an error state - never an empty feed - when the request failed", () => {
    render(
      <CommunityFeed
        {...baseProps}
        posts={[]}
        loading={false}
        pagination={null}
        error={clientApiError("COMMUNITY_FEED_FAILED", "The feed is unavailable.")}
      />
    );

    expect(screen.getByRole("alert")).toBeInTheDocument();
    expect(screen.getByText("The feed is unavailable.")).toBeInTheDocument();
    // The empty-state wording must not appear for a failure.
    expect(screen.queryByText("No OOTD posts yet.")).not.toBeInTheDocument();
  });

  it("offers a retry action on the error state", async () => {
    const onRetry = vi.fn();
    const user = userEvent.setup();

    render(
      <CommunityFeed
        {...baseProps}
        onRetry={onRetry}
        posts={[]}
        loading={false}
        pagination={null}
        error={clientApiError("NETWORK_ERROR", "Cannot reach StyleQuest.")}
      />
    );

    await user.click(screen.getByRole("button", { name: /try again/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("shows the posts the backend returned in the ready state", () => {
    render(
      <CommunityFeed {...baseProps} posts={[post()]} loading={false} error={null} />
    );

    expect(screen.getByRole("article")).toBeInTheDocument();
    expect(screen.getByText("Sam Patel")).toBeInTheDocument();
    expect(screen.queryByText("No OOTD posts yet.")).not.toBeInTheDocument();
  });
});

describe("owner-only delete control", () => {
  it("hides the delete control on another member's post", () => {
    render(
      <CommunityFeed
        {...baseProps}
        posts={[post({ isOwner: false })]}
        loading={false}
        error={null}
      />
    );

    expect(screen.queryByRole("button", { name: /delete your post/i })).not.toBeInTheDocument();
  });

  it("shows the delete control on the viewer's own post", () => {
    render(
      <CommunityFeed
        {...baseProps}
        posts={[post({ isOwner: true })]}
        loading={false}
        error={null}
      />
    );

    expect(screen.getByRole("button", { name: /delete your post/i })).toBeInTheDocument();
  });
});

describe("what a card exposes", () => {
  it("renders only the public post fields and no private account data", () => {
    const { container } = render(
      <CommunityFeed
        {...baseProps}
        posts={[post({ isOwner: true })]}
        loading={false}
        error={null}
      />
    );

    expect(screen.getByText("Sam Patel")).toBeInTheDocument();
    expect(screen.getByText("Layered for a cold morning")).toBeInTheDocument();
    expect(screen.getByText("Winter layers")).toBeInTheDocument();

    const markup = container.innerHTML;
    // Nothing the Community DTO withholds may appear: no ids, no contact
    // details, no measurements, no engagement counts.
    for (const leak of ["@", "publicId", "public_id", "userId", "budget", "measurement", "token"]) {
      expect(markup).not.toContain(leak);
    }
    expect(screen.queryByText(/likes?|views?|comments?/i)).not.toBeInTheDocument();
    // The post id is not printed anywhere a viewer can read it.
    expect(screen.queryByText("post-1")).not.toBeInTheDocument();
  });

  it("describes the photograph by its author", () => {
    render(
      <CommunityFeed {...baseProps} posts={[post()]} loading={false} error={null} />
    );

    expect(screen.getByAltText("OOTD shared by Sam Patel")).toBeInTheDocument();
  });

  it("renders a caption as text, never as markup", () => {
    render(
      <CommunityFeed
        {...baseProps}
        posts={[post({ caption: "<img src=x onerror=alert(1)>bold" })]}
        loading={false}
        error={null}
      />
    );

    // DOMPurify strips the tag; what is left is shown as literal text.
    expect(document.querySelector("article img[src='x']")).toBeNull();
    expect(screen.getByText("bold")).toBeInTheDocument();
  });

  it("omits an unparseable date instead of printing Invalid Date", () => {
    render(
      <CommunityFeed
        {...baseProps}
        posts={[post({ createdAt: "not-a-date" })]}
        loading={false}
        error={null}
      />
    );

    expect(screen.queryByText(/invalid date/i)).not.toBeInTheDocument();
    expect(screen.getByRole("article")).toBeInTheDocument();
  });

  it("renders a post whose optional fields are null", () => {
    render(
      <CommunityFeed
        {...baseProps}
        posts={[
          post({
            caption: null,
            occasion: null,
            outfit: { name: null, items: [{ name: null, category: "Shoes", color: null }] },
          }),
        ]}
        loading={false}
        error={null}
      />
    );

    expect(screen.getByRole("article")).toBeInTheDocument();
    expect(screen.getByText("Shoes")).toBeInTheDocument();
    expect(screen.queryByText("null")).not.toBeInTheDocument();
  });
});
