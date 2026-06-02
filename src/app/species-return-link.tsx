"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { resolveReturnTarget, returnTargetHref, returnTargetLabel, type ReturnTarget } from "./atlas-model";

type SpeciesReturnLinkProps = {
  speciesId: string;
  fallbackTarget: ReturnTarget;
  className: string;
};

function ReturnLink({ target, className }: { target: ReturnTarget; className: string }) {
  return (
    <Link href={returnTargetHref(target)} className={className}>
      返回{returnTargetLabel(target)}
    </Link>
  );
}

function SpeciesReturnLinkInner({ speciesId, fallbackTarget, className }: SpeciesReturnLinkProps) {
  const searchParams = useSearchParams();
  const from = searchParams.get("from") ?? undefined;
  const target = from ? resolveReturnTarget(from, speciesId) : fallbackTarget;

  return <ReturnLink target={target} className={className} />;
}

export function SpeciesReturnLink(props: SpeciesReturnLinkProps) {
  return (
    <Suspense fallback={<ReturnLink target={props.fallbackTarget} className={props.className} />}>
      <SpeciesReturnLinkInner {...props} />
    </Suspense>
  );
}
