import EmailLoginForm from "./parts/EmailLoginForm";
import GoogleButton from "./parts/GoogleButton";

export default function LoginPage() {
  return (
    <div className="card max-w-md mx-auto">
      <h1 className="text-2xl font-bold mb-2">Sign in</h1>
      <p className="text-[color:var(--muted)] mb-6">Use email (magic link) or Google</p>
      <div className="space-y-4">
        <EmailLoginForm />
        <GoogleButton />
      </div>
    </div>
  );
}

