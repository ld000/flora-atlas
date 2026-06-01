import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpeciesRoutePage } from "../../atlas-experience";
import { getSpeciesItem, resolveReturnTarget, speciesItems } from "../../atlas-model";

type SpeciesPageProps = {
  params: Promise<{ id: string }>;
};

export function generateStaticParams() {
  return speciesItems.map(({ species }) => ({ id: species.id }));
}

export async function generateMetadata({ params }: SpeciesPageProps): Promise<Metadata> {
  const { id } = await params;
  const item = getSpeciesItem(id);
  if (!item) return {};

  return {
    title: `${item.species.zh} ${item.species.scientific} | Flora Atlas`,
    description: item.detail.summary,
  };
}

export default async function SpeciesPage({ params }: SpeciesPageProps) {
  const { id } = await params;
  const item = getSpeciesItem(id);

  if (!item) notFound();

  return <SpeciesRoutePage item={item} returnTarget={resolveReturnTarget(undefined, id)} />;
}
