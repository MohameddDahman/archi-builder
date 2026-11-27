import { Hero } from "@/components/home/hero";
import { BookTeaser, BuildTeaser, Filmstrip, Manifesto, Process, Scope, Statement } from "@/components/home/sections";

/**
 * This page is the route for any single-segment address, so without this a
 * request for /wp-login.php, /.env or /apple-touch-icon.png was treated as a
 * language and rendered by a server function, only to end as a 404. Only the
 * built languages exist; anything else gets the static 404.
 *
 * Set here, not on the [lang] layout: a layout passes it to every route below
 * it, and project pages must keep rendering projects added after a build.
 */
export const dynamicParams = false;

export default function HomePage() {
  return (
    <>
      <Hero />
      <Manifesto />
      <Filmstrip />
      <BuildTeaser />
      <Scope />
      <Statement />
      <Process letter="E" />
      <BookTeaser />
    </>
  );
}
