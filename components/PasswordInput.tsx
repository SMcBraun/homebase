"use client";

/*
  PasswordInput – a password box with a show/hide (eye) button.

  PLAIN ENGLISH: Lets the user peek at what they typed, so they can tell a typo
  apart from a real sign-in problem.
  LOGIC: isVisible switches the input type between "password" (dots) and "text"
  (readable). The button only flips isVisible; it never submits the form.
  WHY WE NEED IT: Used on both the Sign in and Sign up pages (one shared
  component), and it gives users clear feedback, which helps accessibility.
  LEARNING GAP: The eye button must be type="button". A plain button inside a
  form acts like "submit" by default and would send the form when clicked.
*/

import { useState } from "react";

type PasswordInputProps = {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  autoComplete: "current-password" | "new-password";
  minLength?: number;
  describedBy?: string;
};

export default function PasswordInput({
  id,
  name,
  value,
  onChange,
  autoComplete,
  minLength,
  describedBy,
}: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <input
        id={id}
        name={name}
        type={isVisible ? "text" : "password"}
        autoComplete={autoComplete}
        required
        minLength={minLength}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-describedby={describedBy}
        className="w-full rounded-md border border-gray-300 py-2 pl-3 pr-12 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
      />
      <button
        type="button"
        onClick={() => setIsVisible((current) => current === false)}
        aria-label={isVisible ? "Hide password" : "Show password"}
        aria-pressed={isVisible}
        aria-controls={id}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-gray-500 hover:text-blue-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
      >
        {isVisible ? <EyeOffIcon /> : <EyeIcon />}
      </button>
    </div>
  );
}

function EyeIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.25 12s3.75-7.5 9.75-7.5S21.75 12 21.75 12s-3.75 7.5-9.75 7.5S2.25 12 2.25 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M2.25 12s3.75-7.5 9.75-7.5S21.75 12 21.75 12s-3.75 7.5-9.75 7.5S2.25 12 2.25 12z" />
      <circle cx="12" cy="12" r="3" />
      <path d="M3 3l18 18" />
    </svg>
  );
}
