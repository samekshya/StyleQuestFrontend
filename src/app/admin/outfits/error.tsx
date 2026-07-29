"use client";

import { useEffect } from "react";

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div style={{ padding: "40px", textAlign: "center" }}>
      <p style={{ color: "#888780", fontFamily: "sans-serif", fontSize: "14px" }}>
        Unable to load this data right now.
      </p>
      <button
        onClick={reset}
        style={{ marginTop: "16px", padding: "8px 16px", background: "#0D0D0B", color: "#F7F5F0", border: "none", borderRadius: "8px", cursor: "pointer" }}
      >
        Try again
      </button>
    </div>
  );
}
