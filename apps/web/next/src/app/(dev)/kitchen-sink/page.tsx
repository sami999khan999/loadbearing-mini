import { server } from "~/server/container.js";
import { notFound } from "~/server/import.js";
import { KitchenSinkScreen } from "./kitchen-sink.screen.js";

// Every theme against every primitive, so an unreadable pairing is seen, not shipped.
// `(dev)` contributes nothing to the URL, so without this the page is public in production.
export default async function Page() {
  if ((await server()).env.isProduction) notFound();
  return <KitchenSinkScreen />;
}
