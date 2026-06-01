import { redirect } from "next/navigation";
import { speciesHref, speciesItems } from "../atlas-model";

export default function SpeciesIndexPage() {
  redirect(speciesHref(speciesItems[0].species.id));
}
