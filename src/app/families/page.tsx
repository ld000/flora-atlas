import { redirect } from "next/navigation";
import { defaultFamilySlug, familyHref } from "../atlas-model";

export default function FamiliesIndexPage() {
  redirect(familyHref(defaultFamilySlug));
}
