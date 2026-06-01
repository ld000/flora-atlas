import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { atlasRegions } from "../../atlas-data";
import { RegionRoutePage } from "../../atlas-experience";
import { getRegion } from "../../atlas-model";

type RegionPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return atlasRegions.map((region) => ({ id: region.id }));
}

export async function generateMetadata({ params }: RegionPageProps): Promise<Metadata> {
  const { id } = await params;
  const region = getRegion(id);
  if (!region) return {};

  return {
    title: `${region.title} | Flora Atlas`,
    description: `${region.subtitle}。${region.summary}`,
  };
}

export default async function RegionPage({ params }: RegionPageProps) {
  const { id } = await params;
  const region = getRegion(id);

  if (!region) notFound();

  return <RegionRoutePage region={region} />;
}
