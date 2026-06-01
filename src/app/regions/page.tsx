import { redirect } from "next/navigation";
import { defaultRegionId, regionHref } from "../atlas-model";

export default function RegionsIndexPage() {
  redirect(regionHref(defaultRegionId));
}
