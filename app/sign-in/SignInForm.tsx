"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import PasswordInput from "@/components/PasswordInput";
import HouseIllustration from "@/components/HouseIllustration";

export default function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsPending(true);

    try {
      const result = await authClient.signIn.email({
        email,
        password,
      });

      if (result.error) {
        setError(result.error.message || "Unable to sign in. Please try again.");
        return;
      }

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
          <h1 className="text-3xl font-bold text-blue-900">Welcome back</h1>
          <p className="mt-2 text-gray-600">
            Sign in to manage your properties and maintenance tasks.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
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
                autoComplete="current-password"
                value={password}
                onChange={setPassword}
              />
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
              {isPending ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-600">
            Don&apos;t have an account?{" "}
            <Link
              href="/sign-up"
              className="font-semibold text-blue-800 underline-offset-4 hover:text-blue-900 hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
