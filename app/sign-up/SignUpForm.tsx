
"use client";

/*
  SignUpForm

  PLAIN ENGLISH: The Sign up form. After an account is created it clears
  itself (name, email, and password, and the eye goes back to hidden).
  LOGIC: formKey is a number that goes up by 1 after success. React treats a
  form with a new key as a brand-new form, so everything inside resets.
  WHY WE NEED IT: Next.js keeps recent pages paused in memory for a fast Back
  button. Without clearing, the old details could show up again later, which
  is a privacy risk on a shared computer.
  LEARNING GAP: Clearing the state variables empties the boxes, and changing
  the key also resets the eye button, because that state lives inside the
  PasswordInput component, not in this form.
*/

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import PasswordInput from "@/components/PasswordInput";
import HouseIllustration from "@/components/HouseIllustration";

export default function SignUpForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [formKey, setFormKey] = useState(0);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsPending(true);

    try {
      const response = await fetch("/api/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(
          result.error ||
            "Unable to create your account. Please try again.",
        );
        return;
      }

      // Automatically sign in the newly registered user.
      const signInResult = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (!signInResult || signInResult.error || !signInResult.ok) {
        setError(
          "Your account was created, but automatic sign-in failed. Please sign in.",
       );
       return;
      }

      // Clear the form so nothing is left behind after Sign out.
      setName("");
      setEmail("");
      setPassword("");
      setFormKey((current) => current + 1);

      router.push("/properties");
      router.refresh();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsPending(false);
    }
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl">
        <div className="bg-linear-to-br from-blue-950 to-blue-800 px-6 py-5">
          <HouseIllustration className="mx-auto h-32 w-auto" />
        </div>

        <div className="p-6 sm:p-8">
          <h1 className="text-3xl font-bold text-blue-900">
            Create your account
          </h1>
          <p className="mt-2 text-gray-700">
            Sign up to start managing your properties and maintenance tasks.
          </p>

          <form
            key={formKey}
            onSubmit={handleSubmit}
            className="mt-6 space-y-5"
          >
            <div>
              <label
                htmlFor="name"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Full name
              </label>
              <input
                id="name"
                name="name"
                type="text"
                autoComplete="name"
                required
                maxLength={150}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="email"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                className="w-full rounded-md border border-gray-300 px-3 py-2 text-gray-900 outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <div>
              <label
                htmlFor="password"
                className="mb-1 block text-sm font-medium text-gray-700"
              >
                Password
              </label>
              <PasswordInput
                id="password"
                name="password"
                autoComplete="new-password"
                minLength={8}
                value={password}
                onChange={setPassword}
                describedBy="password-hint"
              />
              <p id="password-hint" className="mt-1 text-sm text-gray-700">
                Use at least 8 characters.
              </p>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-md bg-red-50 p-3 text-sm font-medium text-red-800"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={isPending}
              className="min-h-14 w-full rounded-xl bg-blue-800 px-4 text-lg font-bold text-white shadow-md transition hover:bg-blue-900 motion-safe:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isPending ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-700">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-semibold text-blue-800 underline-offset-4 hover:text-blue-900 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
