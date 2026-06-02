import { redirect } from "next/navigation";
import { genusHref } from "../atlas-model";

export default function GeneraIndexPage() {
  redirect(genusHref("astrophytum"));
}
