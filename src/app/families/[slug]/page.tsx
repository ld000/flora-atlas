import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { FamilyRoutePage } from "../../atlas-experience";
import { allFamilies, getFamilyRecord } from "../../atlas-model";

type FamilyPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return allFamilies.map(({ family }) => ({ slug: family.slug }));
}

export async function generateMetadata({ params }: FamilyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const record = getFamilyRecord(slug);
  if (!record) return {};

  return {
    title: `${record.family.common} ${record.family.family} | Flora Atlas`,
    description: `${record.family.trait}。${record.family.habitat}`,
  };
}

export default async function FamilyPage({ params }: FamilyPageProps) {
  const { slug } = await params;
  const record = getFamilyRecord(slug);

  if (!record) notFound();

  return <FamilyRoutePage record={record} />;
}
