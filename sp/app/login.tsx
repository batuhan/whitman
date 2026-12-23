import { LoginForm, type LoginProps } from "spacepress/app";

export const metadata = { title: "Sign in to Whitman" };

// The link uses Sign in with Spacefast. LoginForm is for this site's own accounts.
export default function Login({ redirectTo }: LoginProps) {
  // Return to the note whose address was opened, but only on this site.
  const path = redirectTo.replace(/^https?:\/\/[^\/]+/, "");
  const back = path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/wp-") ? path : "/";
  return (
    <main className="sign-in">
      <h1>Whitman</h1>
      <p>The WordPress block editor for your Markdown files. Your notes are only visible to you.</p>
      <a className="sign-in-button" href={`/__spacefast/sign-in?return=${encodeURIComponent(back)}`}>Sign in with Spacefast</a>
      <LoginForm />
    </main>
  );
}
