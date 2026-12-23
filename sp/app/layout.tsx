import type { LayoutProps } from "spacepress/app";
import "./site.css";

// The editor and the sign-in page draw everything on the page themselves.
export const template = "blank";
export const metadata = { robots: { index: false } };

export default function Layout({ children }: LayoutProps) {
  return <div>{children}</div>;
}
