import {
  atlasRegions,
  cactusSpecies,
  familyGroups,
  speciesDetails,
  type AtlasRegion,
  type CactusSpecies,
  type FamilyEntry,
  type GenusProfile,
  type RegionId,
  type SpeciesDetail,
} from "./atlas-data";

export type AtlasMode = "family" | "region";

export type FamilyRecord = {
  family: FamilyEntry;
  groupId: string;
  groupTitle: string;
};

export type SpeciesItem = {
  species: CactusSpecies;
  detail: SpeciesDetail;
};

export type GenusRecord = {
  genus: GenusProfile;
  slug: string;
  family: FamilyEntry;
  groupId: string;
  groupTitle: string;
};

export type ReturnTarget =
  | { mode: "family"; familySlug: string }
  | { mode: "region"; regionId: RegionId }
  | { mode: "genus"; genusSlug: string };

export const defaultFamilySlug = "cactaceae";
export const defaultRegionId: RegionId = "mexico-central-america";

export const allFamilies: FamilyRecord[] = familyGroups.flatMap((group) =>
  group.families.map((family) => ({
    family,
    groupId: group.id,
    groupTitle: group.title,
  })),
);

export const allGeneraCount = allFamilies.reduce((total, item) => total + item.family.genera.length, 0);

export function genusSlug(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

export const allGenera: GenusRecord[] = allFamilies.flatMap((record) =>
  record.family.genera.map((genus) => ({
    genus,
    slug: genusSlug(genus.name),
    family: record.family,
    groupId: record.groupId,
    groupTitle: record.groupTitle,
  })),
);

export const speciesItems: SpeciesItem[] = cactusSpecies.map((species) => ({
  species,
  detail: speciesDetails[species.id],
}));

export const speciesByScientific = new Map(cactusSpecies.map((species) => [species.scientific, species]));

export const speciesByGenus = new Map<string, CactusSpecies[]>();

for (const species of cactusSpecies) {
  const list = speciesByGenus.get(species.genus) ?? [];
  list.push(species);
  speciesByGenus.set(species.genus, list);
}

export function familyHref(slug: string) {
  return `/families/${slug}`;
}

export function regionHref(id: RegionId) {
  return `/regions/${id}`;
}

export function speciesHref(id: string) {
  return `/species/${id}`;
}

export function genusHref(slug: string) {
  return `/genera/${slug}`;
}

export function getFamilyRecord(slug: string) {
  return allFamilies.find((item) => item.family.slug === slug);
}

export function getFamilyRecordOrDefault(slug = defaultFamilySlug) {
  return getFamilyRecord(slug) ?? allFamilies[0];
}

export function getRegion(id: string): AtlasRegion | undefined {
  return atlasRegions.find((region) => region.id === id);
}

export function getRegionOrDefault(id: string = defaultRegionId) {
  return getRegion(id) ?? atlasRegions[0];
}

export function getSpeciesItem(id: string) {
  return speciesItems.find((item) => item.species.id === id);
}

export function getGenusRecord(slug: string) {
  return allGenera.find((item) => item.slug === slug);
}

export function getGenusRecordByName(name: string) {
  return getGenusRecord(genusSlug(name));
}

export function resolveReturnTarget(from: string | undefined, speciesId?: string): ReturnTarget {
  if (from?.startsWith("family:")) {
    const familySlug = from.slice("family:".length);
    if (getFamilyRecord(familySlug)) return { mode: "family", familySlug };
  }

  if (from?.startsWith("genus:")) {
    const genusSlug = from.slice("genus:".length);
    if (getGenusRecord(genusSlug)) return { mode: "genus", genusSlug };
  }

  if (from?.startsWith("region:")) {
    const regionId = from.slice("region:".length);
    const region = getRegion(regionId);
    if (region) return { mode: "region", regionId: region.id };
  }

  if (speciesId) {
    const containingRegion = atlasRegions.find((region) => region.speciesIds.includes(speciesId));
    if (containingRegion) return { mode: "region", regionId: containingRegion.id };

    const item = getSpeciesItem(speciesId);
    const family = item ? allFamilies.find((record) => record.family.family === item.detail.family) : undefined;
    if (family) return { mode: "family", familySlug: family.family.slug };
  }

  return { mode: "region", regionId: defaultRegionId };
}

export function returnTargetHref(target: ReturnTarget) {
  if (target.mode === "family") return familyHref(target.familySlug);
  if (target.mode === "genus") return genusHref(target.genusSlug);
  return regionHref(target.regionId);
}

export function returnTargetLabel(target: ReturnTarget) {
  if (target.mode === "family") return getFamilyRecordOrDefault(target.familySlug).family.common;
  if (target.mode === "genus") return getGenusRecord(target.genusSlug)?.genus.zh ?? getGenusRecord(target.genusSlug)?.genus.name ?? "属页";
  return getRegionOrDefault(target.regionId).title;
}
