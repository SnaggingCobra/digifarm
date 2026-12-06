import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";

export default function ForgotPasswordPage() {
  return <AuthShell title="Reset your password" eyebrow="Account help"><p className="muted mb-6">Enter the email you use for DigiFarm. If we find your account, we&apos;ll send a reset link.</p><AuthForm mode="forgot" /></AuthShell>;
}