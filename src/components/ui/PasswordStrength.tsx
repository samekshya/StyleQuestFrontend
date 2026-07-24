"use client";

// SECURITY: password strength meter - nudges users toward passwords that
// satisfy the backend policy before the form is ever submitted.
import React from "react";

const getStrength = (
  password: string
): { score: number; label: string; color: string } => {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const levels = [
    { score: 0, label: "Too weak", color: "#C4314B" }, // Ruby
    { score: 1, label: "Weak", color: "#C4314B" }, // Ruby
    { score: 2, label: "Fair", color: "#888780" }, // Stone
    { score: 3, label: "Good", color: "#14B8A6" }, // Teal
    { score: 4, label: "Strong", color: "#0F7B6F" }, // Emerald
    { score: 5, label: "Very strong", color: "#0F7B6F" }, // Emerald
  ];

  return levels[score] || levels[0];
};

export const PasswordStrength = ({ password }: { password: string }) => {
  if (!password) return null;
  const strength = getStrength(password);

  return (
    <div className="mt-2">
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((step) => (
          <div
            key={step}
            className="h-1 flex-1 rounded-full transition-colors duration-200"
            style={{
              backgroundColor:
                strength.score >= step ? strength.color : "#E5E3DC",
            }}
          />
        ))}
      </div>
      <p
        className="mt-1 text-[11px] font-sans font-normal"
        style={{ color: strength.color }}
      >
        {strength.label}
      </p>
    </div>
  );
};
