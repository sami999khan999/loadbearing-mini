import { redirect } from "~/server/import.js";

// `/settings` is a container, not a page: without this it 404s, which is what a reader
// who trims one segment off `/settings/roles` gets.
export default function Page() {
  redirect("/settings/account");
}
