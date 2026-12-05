import type { Metadata } from "next";
import SignInForm from "./SignInForm";

export const metadata: Metadata = {
  title: "Sign In",
  description: "Sign in to your HomeBase account.",
};

export default function SignInPage() {
  return <SignInForm />;
}
