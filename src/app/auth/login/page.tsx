import EmailLoginForm from "./parts/EmailLoginForm";
import GoogleButton from "./parts/GoogleButton";

export default function LoginPage() {
  return (
    <main style={{ padding: 16, maxWidth: 420 }}>
      <h1>Sign in</h1>
      <p style={{ opacity: 0.7 }}>Use email (magic link) or Google</p>
      <div style={{ marginTop: 16 }}>
        <EmailLoginForm />
      </div>
      <div style={{ marginTop: 16 }}>
        <GoogleButton />
      </div>
    </main>
  );
}
