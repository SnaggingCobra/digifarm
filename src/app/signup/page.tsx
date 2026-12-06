import { AuthShell } from "@/components/auth/auth-shell";
import { AuthForm } from "@/components/auth/auth-form";

export default function SignupPage() {
  return (

    
    <AuthShell title="Create your account" eyebrow="Join DigiFarm">
      <AuthForm mode="register" />
    </AuthShell>
  );
}



