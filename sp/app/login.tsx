import { LoginForm } from "spacepress/app";

export const metadata = { title: "Sign in to Whitman" };

// The link uses Sign in with Spacefast. LoginForm is for this site's own accounts.
export default function Login() {
  return (
    <main className="sign-in">
      <h1>Whitman</h1>
      <p>The WordPress block editor for your Markdown files. Your notes are only visible to you.</p>
      <a className="sign-in-button" href="/__spacefast/sign-in?return=/">Sign in with Spacefast</a>
      <LoginForm />
    </main>
  );
}
