import React from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ShareOotdButton } from "./ShareOotdButton";
import type { Outfit } from "@/types";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

const fetchPublishableOutfits = vi.fn();
vi.mock("@/lib/community", async () => {
  const actual = await vi.importActual<typeof import("@/lib/community")>(
    "@/lib/community"
  );
  return {
    ...actual,
    fetchPublishableOutfits: (...args: unknown[]) =>
      fetchPublishableOutfits(...args),
  };
});

const savedOutfit: Outfit = {
  id: "outfit-real-123",
  name: "Winter layers",
  occasion: "office",
  confidence: 92,
  items: [],
  isFavourite: true,
  isWorn: false,
  createdAt: "2026-07-01T00:00:00.000Z",
};

const transientSuggestion: Outfit = {
  ...savedOutfit,
  id: "outfit-suggestion-999",
  isFavourite: false,
  isWorn: false,
};

beforeEach(() => {
  push.mockClear();
  fetchPublishableOutfits.mockReset();
});

describe("Share OOTD on a saved outfit", () => {
  it("offers Share OOTD for an outfit the member has saved", () => {
    render(
      <ShareOotdButton outfit={savedOutfit} isFavourite onSaveOutfit={vi.fn()} />
    );

    expect(screen.getByRole("button", { name: /share ootd/i })).toBeInTheDocument();
    expect(screen.queryByText(/save this outfit before sharing/i)).not.toBeInTheDocument();
  });

  it("offers Share OOTD for an outfit that was worn but not favourited", () => {
    render(
      <ShareOotdButton
        outfit={{ ...transientSuggestion, isWorn: true }}
        isFavourite={false}
        onSaveOutfit={vi.fn()}
      />
    );

    expect(screen.getByRole("button", { name: /share ootd/i })).toBeInTheDocument();
  });
});

describe("Share OOTD on an unsaved suggestion", () => {
  it("hides the sharing action and explains what to do first", () => {
    render(
      <ShareOotdButton
        outfit={transientSuggestion}
        isFavourite={false}
        onSaveOutfit={vi.fn()}
      />
    );

    expect(screen.queryByRole("button", { name: /share ootd/i })).not.toBeInTheDocument();
    expect(
      screen.getByText("Save this outfit before sharing it with the Community.")
    ).toBeInTheDocument();
  });

  it("wires the save prompt to the page's real favourite action", async () => {
    const onSaveOutfit = vi.fn();
    const user = userEvent.setup();

    render(
      <ShareOotdButton
        outfit={transientSuggestion}
        isFavourite={false}
        onSaveOutfit={onSaveOutfit}
      />
    );

    await user.click(screen.getByRole("button", { name: /save outfit first/i }));
    expect(onSaveOutfit).toHaveBeenCalledTimes(1);
  });
});

describe("verifying against the saved-outfit lists", () => {
  it("opens the composer with the outfit id from the loaded record", async () => {
    fetchPublishableOutfits.mockResolvedValue([
      {
        id: "outfit-real-123",
        name: "Winter layers",
        occasion: "work",
        itemCount: 3,
        source: "favourite",
      },
    ]);
    const user = userEvent.setup();

    render(
      <ShareOotdButton outfit={savedOutfit} isFavourite onSaveOutfit={vi.fn()} />
    );
    await user.click(screen.getByRole("button", { name: /share ootd/i }));

    const dialog = await screen.findByRole("dialog");
    expect(dialog).toBeInTheDocument();
    // The composer shows the outfit it was locked to - no picker, no other id.
    expect(screen.getByText("Winter layers")).toBeInTheDocument();
    expect(screen.queryByLabelText(/saved outfit$/i)).not.toBeInTheDocument();
  });

  it("refuses to publish an id the backend does not list as saved", async () => {
    // A stale favourite flag: the outfit is not in either saved list.
    fetchPublishableOutfits.mockResolvedValue([
      { id: "some-other-outfit", name: "Other", occasion: null, itemCount: 1, source: "worn" },
    ]);
    const user = userEvent.setup();

    render(
      <ShareOotdButton outfit={savedOutfit} isFavourite onSaveOutfit={vi.fn()} />
    );
    await user.click(screen.getByRole("button", { name: /share ootd/i }));

    await waitFor(() => {
      expect(
        screen.getByText("Save this outfit before sharing it with the Community.")
      ).toBeInTheDocument();
    });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
