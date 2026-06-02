import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GenusRoutePage } from "../../atlas-experience";
import { allGenera, getGenusRecord } from "../../atlas-model";

type GenusPageProps = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return allGenera.map((record) => ({ slug: record.slug }));
}

export async function generateMetadata({ params }: GenusPageProps): Promise<Metadata> {
  const { slug } = await params;
  const record = getGenusRecord(slug);
  if (!record) return {};

  return {
    title: `${record.genus.zh ?? record.genus.name} ${record.genus.name} | Flora Atlas`,
    description: `${record.family.common}下的${record.genus.name}属。${record.genus.note}`,
  };
}

export default async function GenusPage({ params }: GenusPageProps) {
  const { slug } = await params;
  const record = getGenusRecord(slug);

  if (!record) notFound();

  return <GenusRoutePage record={record} />;
}
