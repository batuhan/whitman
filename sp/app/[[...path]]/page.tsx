import { Link, type PageProps } from "spacepress/app";
import { frontend } from "../../_generated/frontend";

// Every note has its own address, such as /notes/research/ferry-timetable. The
// editor finds the note (src/workspace/address.mjs), so one page answers them all.
export const access = "authenticated";
export const metadata = { ...frontend.whitman, title: "Whitman" };

// browser/space.ts hides this when the editor starts. The link has to be here:
// SpacePress prints the sign-in data that createClient() reads in
// browser/space.ts only on pages that use one of its own client features.
export default function Whitman({ user }: PageProps) {
  return <div id="whitman" data-user={user?.name ?? ""}><Link className="opening" href="/">Opening Whitman…</Link></div>;
}
