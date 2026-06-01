import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { AtlasHomeClient } from "./atlas-home-client";
import {
  adaptations,
  atlasRegions,
  cactusLookalikes,
  cactusSpecies,
  classificationNotes,
  familyGroups,
  glossary,
  sources,
  speciesDetails,
  type AtlasRegion,
  type CactusSpecies,
  type FamilyEntry,
  type RegionId,
  type SpeciesDetail,
} from "./atlas-data";
import {
  defaultRegionId,
  familyHref,
  getFamilyRecordOrDefault,
  regionHref,
  returnTargetHref,
  returnTargetLabel,
  speciesByGenus,
  speciesByScientific,
  speciesHref,
  type FamilyRecord,
  type ReturnTarget,
  type SpeciesItem,
} from "./atlas-model";

const regionMapStyles: Record<RegionId, { label: string; fill: string; stroke: string; pattern: string }> = {
  "north-america": {
    label: "索诺兰荒漠",
    fill: "#d8c08f",
    stroke: "#8a6b2f",
    pattern: "pattern-spines",
  },
  "mexico-central-america": {
    label: "石灰岩灌丛",
    fill: "#c9d2b0",
    stroke: "#687946",
    pattern: "pattern-limestone",
  },
  "south-america": {
    label: "干谷雾漠",
    fill: "#b8c9c6",
    stroke: "#4e7c81",
    pattern: "pattern-fog",
  },
  "southern-africa": {
    label: "开普卡鲁",
    fill: "#d7cfb1",
    stroke: "#8a7f4e",
    pattern: "pattern-quartz",
  },
  "east-africa-arabia": {
    label: "东非阿拉伯",
    fill: "#d3b196",
    stroke: "#9b4a35",
    pattern: "pattern-rock",
  },
  "madagascar-socotra": {
    label: "岛屿干林",
    fill: "#c8b28f",
    stroke: "#80633f",
    pattern: "pattern-thorns",
  },
  "central-asia-china": {
    label: "中亚盐地",
    fill: "#c9d8d4",
    stroke: "#5d7e82",
    pattern: "pattern-salt",
  },
  "mediterranean-coasts": {
    label: "地中海海岸",
    fill: "#d9c596",
    stroke: "#9a7a35",
    pattern: "pattern-dunes",
  },
};

function Label({ children }: { children: ReactNode }) {
  return (
    <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--muted)]">
      {children}
    </span>
  );
}

function Pill({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "green" | "blue" | "warm" }) {
  const toneClass =
    tone === "green"
      ? "border-[var(--cactus)] bg-[color-mix(in_srgb,var(--cactus)_10%,white)] text-[var(--ink)]"
      : tone === "blue"
        ? "border-[var(--mineral)] bg-[color-mix(in_srgb,var(--mineral)_10%,white)] text-[var(--ink)]"
        : tone === "warm"
          ? "border-[var(--amber)] bg-[color-mix(in_srgb,var(--amber)_12%,white)] text-[var(--ink)]"
          : "border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_70%,white)] text-[var(--muted)]";

  return <span className={`inline-flex border px-2 py-1 text-xs font-medium ${toneClass}`}>{children}</span>;
}

function HeaderIcon({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className="size-4 fill-none stroke-current stroke-[1.8]">
      {children}
    </svg>
  );
}

function SiteHeader({ homeMode = false, showSources = false }: { homeMode?: boolean; showSources?: boolean }) {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[color-mix(in_srgb,var(--paper)_94%,white)]/95 backdrop-blur">
      <div className={`mx-auto flex h-[72px] items-center justify-between gap-4 px-5 sm:px-8 ${homeMode ? "max-w-none" : "max-w-7xl"}`}>
        <div className="flex min-w-0 items-center gap-5">
          <Link className="flex shrink-0 items-center gap-3" href="/" aria-label="Flora Atlas home">
            <span className="grid size-9 place-items-center border border-[var(--ink)] bg-[var(--cactus)] text-sm font-black text-white">
              FA
            </span>
            <span>
              <span className="block text-lg font-semibold leading-tight text-[var(--ink)]">Flora Atlas</span>
              <span className="block text-xs text-[var(--muted)]">万植图谱</span>
            </span>
          </Link>
          {homeMode ? (
            <>
              <span className="hidden h-8 w-px bg-[var(--line)] sm:block" aria-hidden="true" />
              <h1 className="hidden truncate text-base font-semibold text-[var(--ink)] sm:block lg:text-lg">
                从地图进入沙生植物专题
              </h1>
            </>
          ) : null}
        </div>

        {homeMode ? (
          <div className="flex shrink-0 items-center gap-4 text-sm text-[var(--muted)]">
            <a href="#notes" className="hidden items-center gap-2 transition hover:text-[var(--ink)] lg:inline-flex">
              <HeaderIcon>
                <path d="M5 5.5h5.5A3.5 3.5 0 0 1 14 9v10H8.5A3.5 3.5 0 0 1 5 15.5v-10Z" />
                <path d="M14 9a3.5 3.5 0 0 1 3.5-3.5H19v11h-1.5A3.5 3.5 0 0 0 14 20" />
              </HeaderIcon>
              阅读笔记
            </a>
            <a href="#guide" className="hidden items-center gap-2 transition hover:text-[var(--ink)] lg:inline-flex">
              <HeaderIcon>
                <circle cx="12" cy="12" r="9" />
                <path d="M9.8 9.6a2.3 2.3 0 0 1 4.4.9c0 1.8-2.2 2-2.2 3.6" />
                <path d="M12 17.2v.1" />
              </HeaderIcon>
              使用指南
            </a>
            <form action="/#guide" role="search" className="hidden h-9 w-[280px] items-center gap-2 border border-[var(--line)] bg-white/55 px-3 text-xs text-[var(--muted)] shadow-sm transition focus-within:border-[var(--cactus)] focus-within:bg-white xl:flex">
              <button type="submit" aria-label="搜索" className="grid size-5 place-items-center text-[var(--muted)] transition hover:text-[var(--ink)]">
                <HeaderIcon>
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="m16 16 4 4" />
                </HeaderIcon>
              </button>
              <input
                name="q"
                type="search"
                placeholder="搜索地区、植物或关键词"
                className="min-w-0 flex-1 bg-transparent text-xs text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
              />
              <span className="ml-auto rounded-sm border border-[var(--line)] px-1.5 py-0.5 font-mono text-[10px]">⌘K</span>
            </form>
          </div>
        ) : (
          <nav className="hidden items-center gap-6 text-sm text-[var(--muted)] md:flex">
            <Link href={regionHref(defaultRegionId)} className="transition hover:text-[var(--ink)]">
              按地区
            </Link>
            {showSources ? (
              <a href="#sources" className="transition hover:text-[var(--ink)]">
                来源
              </a>
            ) : null}
          </nav>
        )}
      </div>
    </header>
  );
}

function RouteShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <SiteHeader showSources />
      {children}
    </main>
  );
}

function HeroMapPreview({
  selectedRegionId = defaultRegionId,
  label = "万植图谱沙生植物专题真实世界地图与生态区叠层",
}: {
  selectedRegionId?: RegionId;
  label?: string;
}) {
  return (
    <div className="relative aspect-[960/520] overflow-hidden border border-[var(--line)] bg-[#e8ece2]">
      <svg viewBox="0 0 960 520" aria-label={label} className="relative z-10 h-full w-full">
        <defs>
          <linearGradient id="map-paper" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#f7f5eb" />
            <stop offset="48%" stopColor="#e7ece2" />
            <stop offset="100%" stopColor="#d8ded3" />
          </linearGradient>
          <radialGradient id="map-light" cx="48%" cy="42%" r="70%">
            <stop offset="0%" stopColor="#fffdf4" stopOpacity="0.92" />
            <stop offset="68%" stopColor="#dde5dc" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#cfd8cf" stopOpacity="0.38" />
          </radialGradient>
          <pattern id="pattern-spines" width="18" height="18" patternUnits="userSpaceOnUse">
            <rect width="18" height="18" fill="#d8c08f" />
            <path d="M9 3v12M4 8l10 3M14 7L5 13" stroke="#8a6b2f" strokeWidth="1" opacity="0.58" />
          </pattern>
          <pattern id="pattern-limestone" width="16" height="16" patternUnits="userSpaceOnUse">
            <rect width="16" height="16" fill="#c9d2b0" />
            <circle cx="4" cy="5" r="1.4" fill="#687946" opacity="0.55" />
            <circle cx="11" cy="10" r="1.7" fill="#f8f4df" opacity="0.86" />
            <path d="M0 15L16 2" stroke="#687946" strokeWidth="0.7" opacity="0.28" />
          </pattern>
          <pattern id="pattern-fog" width="22" height="14" patternUnits="userSpaceOnUse">
            <rect width="22" height="14" fill="#b8c9c6" />
            <path d="M0 5C5 2 10 8 15 5S22 6 24 4M-2 11C4 8 8 13 14 10s9 1 12-2" stroke="#4e7c81" strokeWidth="1" fill="none" opacity="0.58" />
          </pattern>
          <pattern id="pattern-quartz" width="20" height="20" patternUnits="userSpaceOnUse">
            <rect width="20" height="20" fill="#d7cfb1" />
            <path d="M10 2l6 8-6 8-6-8zM0 18l5-6 5 6" stroke="#8a7f4e" strokeWidth="0.9" fill="none" opacity="0.5" />
            <path d="M10 2v16M4 10h12" stroke="#fff8dc" strokeWidth="0.7" opacity="0.65" />
          </pattern>
          <pattern id="pattern-rock" width="18" height="18" patternUnits="userSpaceOnUse">
            <rect width="18" height="18" fill="#d3b196" />
            <path d="M1 13C5 8 9 14 13 9s6 0 8-4M2 4h5M11 15h5" stroke="#9b4a35" strokeWidth="1" fill="none" opacity="0.56" />
          </pattern>
          <pattern id="pattern-thorns" width="18" height="18" patternUnits="userSpaceOnUse">
            <rect width="18" height="18" fill="#c8b28f" />
            <path d="M9 2v14M9 7l5-3M9 11l-5 3" stroke="#80633f" strokeWidth="1.1" opacity="0.58" />
          </pattern>
          <pattern id="pattern-salt" width="22" height="18" patternUnits="userSpaceOnUse">
            <rect width="22" height="18" fill="#c9d8d4" />
            <path d="M4 3h10l4 5-6 7H3L0 9z" stroke="#5d7e82" strokeWidth="0.8" fill="none" opacity="0.5" />
            <path d="M6 9h10" stroke="#ffffff" strokeWidth="1" opacity="0.78" />
          </pattern>
          <pattern id="pattern-dunes" width="24" height="16" patternUnits="userSpaceOnUse">
            <rect width="24" height="16" fill="#d9c596" />
            <path d="M-2 11C4 4 12 4 18 11S28 17 34 10M-6 5C1 0 8 1 14 6s12 5 18 0" stroke="#9a7a35" strokeWidth="1" fill="none" opacity="0.52" />
          </pattern>
        </defs>

        <rect width="960" height="520" fill="url(#map-paper)" />
        <rect width="960" height="520" fill="url(#map-light)" />
        <g opacity="0.22" stroke="#6c7770" strokeWidth="0.8">
          {Array.from({ length: 9 }, (_, index) => (
            <path key={`v-${index}`} d={`M${96 + index * 96} 36V484`} />
          ))}
          {Array.from({ length: 5 }, (_, index) => (
            <path key={`h-${index}`} d={`M52 ${86 + index * 82}H908`} />
          ))}
        </g>
        <image
          href="/world-map-base.svg"
          x="0"
          y="0"
          width="960"
          height="520"
          preserveAspectRatio="xMidYMid meet"
          className="pointer-events-none"
        />

        {atlasRegions.map((region, index) => {
          const active = region.id === selectedRegionId;
          const style = regionMapStyles[region.id];

          return (
            <a key={region.id} href={regionHref(region.id)} aria-label={`查看${region.title}`} className="group outline-none">
              <path
                d={region.map.path}
                fill={`url(#${style.pattern})`}
                stroke={active ? "var(--ink)" : style.stroke}
                strokeWidth={active ? 3 : 1.7}
                opacity={active ? 1 : 0.82}
                className="cursor-pointer transition duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
              />
              <circle
                cx={region.map.markerX}
                cy={region.map.markerY}
                r={active ? 16 : 12}
                className={`pointer-events-none stroke-[var(--ink)] ${active ? "fill-[var(--ink)]" : "fill-[var(--paper)]"}`}
              />
              <text
                x={region.map.markerX}
                y={region.map.markerY + 4}
                textAnchor="middle"
                className={`pointer-events-none fill-current text-[12px] font-bold ${active ? "text-white" : "text-[var(--ink)]"}`}
              >
                {String(index + 1).padStart(2, "0")}
              </text>
              <g className="pointer-events-none hidden md:block">
                <rect
                  x={region.map.labelX - 46}
                  y={region.map.labelY - 15}
                  width="92"
                  height="24"
                  fill="#fbfaf4"
                  stroke={active ? "var(--ink)" : "var(--line)"}
                  opacity={active ? 0.96 : 0.82}
                />
                <text
                  x={region.map.labelX}
                  y={region.map.labelY + 1}
                  textAnchor="middle"
                  className="fill-[var(--ink)] text-[11px] font-semibold"
                >
                  {style.label}
                </text>
              </g>
            </a>
          );
        })}
        <g className="pointer-events-none">
          <rect x="58" y="438" width="250" height="42" fill="#fbfaf4" stroke="var(--line)" opacity="0.9" />
          <text x="74" y="456" className="fill-[var(--muted)] font-mono text-[10px] uppercase tracking-[0.12em]">
            biome textures
          </text>
          <text x="74" y="472" className="fill-[var(--ink)] text-[12px]">
            刺丛 / 石灰岩 / 雾漠 / 盐盆 / 海岸沙丘
          </text>
        </g>
      </svg>
    </div>
  );
}

export function AtlasHomePage() {
  return (
    <main className="min-h-dvh overflow-x-hidden bg-[var(--paper)] text-[var(--foreground)]">
      <SiteHeader homeMode />
      <AtlasHomeClient />
    </main>
  );
}

function Breadcrumbs({
  mode,
  family,
  region,
  species,
}: {
  mode: "family" | "region" | "species";
  family?: FamilyEntry;
  region?: AtlasRegion;
  species?: CactusSpecies;
}) {
  return (
    <nav aria-label="当前位置" className="flex flex-wrap items-center gap-2 text-xs text-[var(--muted)]">
      <Link href="/" className="transition hover:text-[var(--ink)]">
        首页
      </Link>
      {mode === "family" && family ? (
        <>
          <span>/</span>
          <Link href={familyHref(family.slug)} className="italic transition hover:text-[var(--ink)]">
            {family.family}
          </Link>
        </>
      ) : null}
      {mode === "region" && region ? (
        <>
          <span>/</span>
          <Link href={regionHref(region.id)} className="transition hover:text-[var(--ink)]">
            {region.title}
          </Link>
        </>
      ) : null}
      {mode === "species" && species ? (
        <>
          <span>/</span>
          <span className="italic">{species.scientific}</span>
        </>
      ) : null}
    </nav>
  );
}

function FamilyLedger({ selectedFamilySlug }: { selectedFamilySlug: string }) {
  return (
    <aside className="border border-[var(--line)] bg-[#f3f1e8] lg:sticky lg:top-[82px] lg:max-h-[calc(100vh-98px)] lg:overflow-auto">
      <div className="border-b border-[var(--line)] px-4 py-4">
        <Label>family ledger</Label>
        <h2 className="mt-2 text-xl font-semibold text-[var(--ink)]">按科下钻</h2>
      </div>
      <div>
        {familyGroups.map((group) => (
          <section key={group.id} className="border-b border-[var(--line)] last:border-b-0">
            <div className="bg-[color-mix(in_srgb,var(--paper)_58%,white)] px-4 py-3">
              <h3 className="text-sm font-semibold text-[var(--ink)]">{group.title}</h3>
              <p className="mt-1 text-xs leading-5 text-[var(--muted)]">{group.summary}</p>
            </div>
            <div className="divide-y divide-[var(--line)]">
              {group.families.map((family) => {
                const active = family.slug === selectedFamilySlug;
                return (
                  <Link
                    key={family.slug}
                    href={familyHref(family.slug)}
                    aria-current={active ? "page" : undefined}
                    className={`block w-full border-l-4 px-4 py-3 text-left transition hover:bg-white/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink)] ${
                      active ? "border-l-[var(--cactus)] bg-white" : "border-l-transparent"
                    }`}
                  >
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-semibold text-[var(--ink)]">{family.common}</span>
                      <span className="text-xs text-[var(--mineral)]">{family.genera.length} 属</span>
                    </span>
                    <span className="mt-1 block text-xs italic text-[var(--muted)]">{family.family}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
      </div>
    </aside>
  );
}

function SpeciesThumbnail({
  species,
}: {
  species: CactusSpecies;
}) {
  return (
    <Link
      href={speciesHref(species.id)}
      className="grid grid-cols-[72px_1fr] items-center gap-3 border-b border-[var(--line)] py-3 text-left transition hover:bg-white/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink)]"
    >
      <Image
        src={`/species/${species.id}.png`}
        alt={`${species.zh}标本图`}
        width={144}
        height={108}
        sizes="72px"
        className="aspect-[4/3] border border-[var(--line)] bg-white object-cover"
      />
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-[var(--ink)]">{species.zh}</span>
        <span className="mt-1 block break-words text-xs italic text-[var(--muted)]">{species.scientific}</span>
        <span className="mt-1 line-clamp-2 block text-xs leading-5 text-[var(--muted)]">{species.identification}</span>
      </span>
    </Link>
  );
}

function GenusRows({
  family,
}: {
  family: FamilyEntry;
}) {
  return (
    <div className="overflow-hidden border-y border-[var(--line)]">
      {family.genera.map((genus) => {
        const species =
          speciesByGenus.get(genus.name) ??
          genus.examples?.map((example) => speciesByScientific.get(example)).filter((item): item is CactusSpecies => Boolean(item)) ??
          [];

        return (
          <section key={genus.name} className="grid gap-3 border-b border-[var(--line)] px-4 py-4 last:border-b-0 md:grid-cols-[170px_1fr]">
            <div>
              <h4 className="font-semibold italic text-[var(--ink)]">{genus.name}</h4>
              <p className="mt-1 text-sm text-[var(--clay)]">{genus.zh}</p>
            </div>
            <div>
              <p className="text-sm leading-6 text-[var(--muted)]">{genus.note}</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {genus.regions.map((region) => (
                  <Pill key={region} tone="blue">
                    {region}
                  </Pill>
                ))}
              </div>
              {genus.aliases?.length ? (
                <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                  常见旧名/异名：<span className="italic">{genus.aliases.join(" / ")}</span>
                </p>
              ) : null}
              {species.length ? (
                <div className="mt-3 border-t border-[var(--line)]">
                  {species.map((item) => (
                    <SpeciesThumbnail key={item.id} species={item} />
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function FamilyDetailView({ record }: { record: FamilyRecord }) {
  const { family, groupTitle } = record;
  const matchingRegions = atlasRegions.filter((region) => region.familySlugs.includes(family.slug));
  const detailedSpecies = cactusSpecies.filter((species) => speciesDetails[species.id]?.family === family.family);

  return (
    <article className="border border-[var(--line)] bg-[var(--paper)]">
      <header className="border-b border-[var(--line)] px-5 py-5">
        <Breadcrumbs mode="family" family={family} />
        <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-semibold text-[var(--clay)]">{family.common}</p>
            <h1 className="mt-1 break-words text-4xl font-semibold italic leading-tight text-[var(--ink)]">
              {family.family}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Pill tone="green">{groupTitle}</Pill>
            <Pill>{family.genera.length} 属线索</Pill>
            <Pill tone={detailedSpecies.length ? "warm" : "neutral"}>
              {detailedSpecies.length ? `${detailedSpecies.length} 个完整品种` : "暂无完整品种"}
            </Pill>
          </div>
        </div>
      </header>

      <div className="grid border-b border-[var(--line)] md:grid-cols-3">
        <div className="border-b border-[var(--line)] p-4 md:border-b-0 md:border-r">
          <Label>Trait</Label>
          <p className="mt-2 text-sm leading-6 text-[var(--ink)]">{family.trait}</p>
        </div>
        <div className="border-b border-[var(--line)] p-4 md:border-b-0 md:border-r">
          <Label>Strategy</Label>
          <p className="mt-2 text-sm leading-6 text-[var(--ink)]">{family.strategy}</p>
        </div>
        <div className="p-4">
          <Label>Habitat</Label>
          <p className="mt-2 text-sm leading-6 text-[var(--ink)]">{family.habitat}</p>
        </div>
      </div>

      <section className="px-5 py-5">
        <div className="flex flex-wrap gap-2">
          {family.tags.map((tag) => (
            <Pill key={tag} tone="green">
              {tag}
            </Pill>
          ))}
        </div>
        {family.taxonomyNote ? (
          <p className="mt-4 border-l-2 border-[var(--amber)] pl-3 text-sm leading-6 text-[var(--muted)]">
            {family.taxonomyNote}
          </p>
        ) : null}
      </section>

      <section className="px-5 pb-5">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div>
            <Label>Genus ledger</Label>
            <h2 className="mt-1 text-xl font-semibold text-[var(--ink)]">属与可达品种</h2>
          </div>
          {!detailedSpecies.length ? <Pill>此科目前停在科/属概览</Pill> : null}
        </div>
        <GenusRows family={family} />
      </section>

      <section className="border-t border-[var(--line)] px-5 py-5">
        <Label>Linked regions</Label>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {matchingRegions.map((region) => (
            <Link
              key={region.id}
              href={regionHref(region.id)}
              className="border border-[var(--line)] bg-white/45 px-3 py-3 text-left transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink)]"
            >
              <span className="block text-sm font-semibold text-[var(--ink)]">{region.title}</span>
              <span className="mt-1 line-clamp-2 block text-xs leading-5 text-[var(--muted)]">{region.summary}</span>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}

function RegionList({ selectedRegionId }: { selectedRegionId: RegionId }) {
  return (
    <aside className="border border-[var(--line)] bg-[#f6f4ec] lg:sticky lg:top-[82px] lg:max-h-[calc(100vh-98px)] lg:overflow-auto">
      <div className="border-b border-[var(--line)] px-4 py-4">
        <Label>region index</Label>
        <h2 className="mt-2 text-xl font-semibold text-[var(--ink)]">按地区下钻</h2>
      </div>
      <div className="divide-y divide-[var(--line)]">
        {atlasRegions.map((region, index) => {
          const active = region.id === selectedRegionId;
          return (
            <Link
              key={region.id}
              href={regionHref(region.id)}
              aria-current={active ? "page" : undefined}
              className={`grid w-full grid-cols-[42px_1fr] gap-3 border-l-4 px-4 py-3 text-left transition hover:bg-white/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink)] ${
                active ? "border-l-[var(--mineral)] bg-white" : "border-l-transparent"
              }`}
            >
              <span className="font-mono text-xs font-semibold text-[var(--muted)]">{String(index + 1).padStart(2, "0")}</span>
              <span>
                <span className="block text-sm font-semibold text-[var(--ink)]">{region.title}</span>
                <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">{region.subtitle}</span>
              </span>
            </Link>
          );
        })}
      </div>
    </aside>
  );
}

function RegionMap({ selectedRegionId }: { selectedRegionId: RegionId }) {
  return (
    <section className="border border-[var(--line)] bg-[#eef0e8]">
      <div className="border-b border-[var(--line)] px-4 py-3">
        <Label>clickable ecological map</Label>
      </div>
      <HeroMapPreview selectedRegionId={selectedRegionId} />
      <div className="grid divide-y divide-[var(--line)] border-t border-[var(--line)] md:hidden">
        {atlasRegions.map((region, index) => (
          <Link key={region.id} href={regionHref(region.id)} className="grid grid-cols-[42px_1fr_auto] items-center gap-3 px-4 py-3 text-left">
            <span className="font-mono text-xs text-[var(--muted)]">{String(index + 1).padStart(2, "0")}</span>
            <span className="text-sm font-semibold text-[var(--ink)]">{region.title}</span>
            <span className="text-xs text-[var(--mineral)]">{region.familySlugs.length} 科</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

function RegionDetailView({ region }: { region: AtlasRegion }) {
  const families = region.familySlugs.map(getFamilyRecordOrDefault).filter((record) => Boolean(record?.family));
  const species = region.speciesIds.map((id) => cactusSpecies.find((item) => item.id === id)).filter((item): item is CactusSpecies => Boolean(item));

  return (
    <article className="border border-[var(--line)] bg-[var(--paper)]">
      <header className="border-b border-[var(--line)] px-5 py-5">
        <Breadcrumbs mode="region" region={region} />
        <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-semibold text-[var(--mineral)]">{region.subtitle}</p>
            <h1 className="mt-1 text-4xl font-semibold leading-tight text-[var(--ink)]">{region.title}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Pill tone="blue">{families.length} 科</Pill>
            <Pill>{region.microhabitats.length} 微生境</Pill>
            <Pill tone={species.length ? "warm" : "neutral"}>{species.length ? `${species.length} 个完整品种` : "暂无完整品种"}</Pill>
          </div>
        </div>
        <p className="mt-4 max-w-4xl text-base leading-7 text-[var(--muted)]">{region.summary}</p>
      </header>

      <dl className="grid border-b border-[var(--line)] md:grid-cols-3">
        <div className="border-b border-[var(--line)] p-4 md:border-b-0 md:border-r">
          <Label>Climate</Label>
          <dd className="mt-2 text-sm leading-6 text-[var(--ink)]">{region.climate}</dd>
        </div>
        <div className="border-b border-[var(--line)] p-4 md:border-b-0 md:border-r">
          <Label>Substrate</Label>
          <dd className="mt-2 text-sm leading-6 text-[var(--ink)]">{region.substrate}</dd>
        </div>
        <div className="p-4">
          <Label>Signature</Label>
          <dd className="mt-2 text-sm leading-6 text-[var(--ink)]">{region.signature}</dd>
        </div>
      </dl>

      <section className="px-5 py-5">
        <Label>Microhabitats</Label>
        <div className="mt-3 flex flex-wrap gap-2">
          {region.microhabitats.map((habitat) => (
            <Pill key={habitat} tone="blue">
              {habitat}
            </Pill>
          ))}
        </div>
      </section>

      <section className="grid gap-5 border-t border-[var(--line)] px-5 py-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div>
          <Label>Families in this region</Label>
          <div className="mt-3 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {families.map(({ family }) => (
              <Link
                key={family.slug}
                href={familyHref(family.slug)}
                className="grid w-full gap-3 px-3 py-3 text-left transition hover:bg-white/65 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--ink)] md:grid-cols-[180px_1fr_auto]"
              >
                <span>
                  <span className="block text-sm font-semibold text-[var(--ink)]">{family.common}</span>
                  <span className="mt-1 block text-xs italic text-[var(--muted)]">{family.family}</span>
                </span>
                <span className="text-sm leading-6 text-[var(--muted)]">{family.trait}</span>
                <span className="text-xs text-[var(--mineral)]">{family.genera.length} 属</span>
              </Link>
            ))}
          </div>
        </div>

        <div>
          <Label>Detailed specimens</Label>
          <div className="mt-3 border-y border-[var(--line)]">
            {species.length ? (
              species.map((item) => <SpeciesThumbnail key={item.id} species={item} />)
            ) : (
              <p className="px-3 py-4 text-sm leading-6 text-[var(--muted)]">
                这个地区目前没有完整单一品种详页。可以继续查看左侧的科和属，后续再补代表种。
              </p>
            )}
          </div>
        </div>
      </section>
    </article>
  );
}

function SpeciesPortraitFigure({ species, detail }: { species: CactusSpecies; detail: SpeciesDetail }) {
  return (
    <figure className="border border-[var(--line)] bg-[#fbfaf4] p-2">
      <Image
        src={`/species/${species.id}.png`}
        alt={detail.visual.alt}
        width={1448}
        height={1086}
        sizes="(max-width: 1024px) 100vw, 42vw"
        priority
        className="aspect-[4/3] h-auto w-full object-cover"
      />
      <figcaption className="border-t border-[var(--line)] px-2 py-2 text-xs leading-5 text-[var(--muted)]">
        {detail.visual.caption}
      </figcaption>
    </figure>
  );
}

function SpeciesDetailPage({ item, returnTarget }: { item: SpeciesItem; returnTarget: ReturnTarget }) {
  const { species, detail } = item;
  const related = detail.relatedSpecies
    .map((id) => cactusSpecies.find((candidate) => candidate.id === id))
    .filter((candidate): candidate is CactusSpecies => Boolean(candidate));
  const careRows = [
    ["光照", detail.care.light],
    ["浇水", detail.care.water],
    ["介质", detail.care.soil],
    ["温度", detail.care.temperature],
    ["生长期", detail.care.growthSeason],
    ["繁殖", detail.care.propagation],
  ];

  return (
    <article id={`species-${species.id}`} className="border border-[var(--line)] bg-[var(--paper)]">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
        <Breadcrumbs mode="species" species={species} />
        <Link
          href={returnTargetHref(returnTarget)}
          className="border border-[var(--line)] bg-white/65 px-3 py-2 text-sm font-semibold text-[var(--ink)] transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
        >
          返回{returnTargetLabel(returnTarget)}
        </Link>
      </header>

      <div className="grid lg:grid-cols-[minmax(320px,0.92fr)_minmax(0,1.08fr)]">
        <div className="border-b border-[var(--line)] bg-[#f7f2e8] p-4 lg:border-b-0 lg:border-r">
          <SpeciesPortraitFigure species={species} detail={detail} />
        </div>

        <div className="min-w-0 p-5">
          <div className="flex flex-wrap gap-2">
            <Pill tone="green">{detail.family}</Pill>
            <Pill>{species.form}</Pill>
            <Pill tone="warm">{detail.difficulty}</Pill>
          </div>
          <p className="mt-5 text-sm font-semibold text-[var(--clay)]">{species.zh}</p>
          <h1 className="mt-1 break-words text-4xl font-semibold italic leading-tight text-[var(--ink)]">
            {species.scientific}
          </h1>
          {species.aliases?.length ? (
            <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
              常见旧名/异名：<span className="italic">{species.aliases.join(" / ")}</span>
            </p>
          ) : null}
          <p className="mt-4 text-lg leading-8 text-[var(--ink)]">{detail.summary}</p>

          <dl className="mt-5 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            <div className="grid gap-2 py-3 sm:grid-cols-[120px_1fr]">
              <dt className="font-semibold text-[var(--ink)]">原产地/区域</dt>
              <dd className="text-sm leading-6 text-[var(--muted)]">{species.range}</dd>
            </div>
            <div className="grid gap-2 py-3 sm:grid-cols-[120px_1fr]">
              <dt className="font-semibold text-[var(--ink)]">生境</dt>
              <dd className="text-sm leading-6 text-[var(--muted)]">{detail.habitat}</dd>
            </div>
            <div className="grid gap-2 py-3 sm:grid-cols-[120px_1fr]">
              <dt className="font-semibold text-[var(--ink)]">习性</dt>
              <dd className="text-sm leading-6 text-[var(--muted)]">{detail.habit}</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="grid gap-5 border-t border-[var(--line)] px-5 py-5 xl:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        <div>
          <Label>Field marks</Label>
          <ol className="mt-3 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {detail.fieldMarks.map((mark, index) => (
              <li key={mark} className="grid grid-cols-[42px_1fr] gap-3 py-3">
                <span className="font-mono text-xs text-[var(--cactus)]">{String(index + 1).padStart(2, "0")}</span>
                <span className="text-sm leading-6 text-[var(--muted)]">{mark}</span>
              </li>
            ))}
          </ol>
        </div>

        <div>
          <Label>Care ledger</Label>
          <dl className="mt-3 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {careRows.map(([label, body]) => (
              <div key={label} className="grid gap-2 py-3 sm:grid-cols-[90px_1fr]">
                <dt className="font-semibold text-[var(--ink)]">{label}</dt>
                <dd className="text-sm leading-6 text-[var(--muted)]">{body}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="grid gap-5 border-t border-[var(--line)] px-5 py-5 xl:grid-cols-2">
        <div className="border border-[var(--amber)] bg-[color-mix(in_srgb,var(--amber)_9%,white)] p-4">
          <Label>Conservation and names</Label>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            <span className="font-semibold text-[var(--ink)]">保护：</span>
            {detail.conservation}
          </p>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            <span className="font-semibold text-[var(--ink)]">命名：</span>
            {detail.taxonomy}
          </p>
          <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
            <span className="font-semibold text-[var(--ink)]">易混淆：</span>
            {detail.confusion}
          </p>
          {species.note ? <p className="mt-3 border-l-2 border-[var(--clay)] pl-3 text-sm leading-6 text-[var(--muted)]">{species.note}</p> : null}
        </div>
        <div>
          <Label>Related specimens</Label>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {related.map((relatedSpecies) => (
              <SpeciesThumbnail key={relatedSpecies.id} species={relatedSpecies} />
            ))}
          </div>
        </div>
      </section>
    </article>
  );
}

function ReferenceDesk() {
  return (
    <section id="sources" className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
      <div className="grid gap-5 border-t border-[var(--line)] pt-6 lg:grid-cols-3">
        <section>
          <Label>Glossary</Label>
          <h2 className="mt-2 text-xl font-semibold text-[var(--ink)]">术语表</h2>
          <div className="mt-4 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {glossary.map(([term, body]) => (
              <div key={term} className="py-3">
                <h3 className="font-semibold text-[var(--ink)]">{term}</h3>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <Label>Adaptations</Label>
          <h2 className="mt-2 text-xl font-semibold text-[var(--ink)]">适应策略</h2>
          <div className="mt-4 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {adaptations.map(([title, body]) => (
              <div key={title} className="py-3">
                <h3 className="font-semibold text-[var(--ink)]">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{body}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <Label>Sources and names</Label>
          <h2 className="mt-2 text-xl font-semibold text-[var(--ink)]">命名与来源</h2>
          <div className="mt-4 divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {classificationNotes.map(([oldName, note]) => (
              <div key={oldName} className="py-3">
                <h3 className="font-semibold italic text-[var(--ink)]">{oldName}</h3>
                <p className="mt-1 text-sm leading-6 text-[var(--muted)]">{note}</p>
              </div>
            ))}
          </div>
          <div className="mt-5 border border-[var(--line)] bg-[var(--paper)] p-4">
            <h3 className="font-semibold text-[var(--ink)]">Sources</h3>
            <div className="mt-3 space-y-2 text-sm">
              {sources.map(([label, href]) => (
                <a key={label} href={href} target="_blank" rel="noreferrer" className="block border-b border-[var(--line)] pb-2 text-[var(--muted)] transition hover:text-[var(--ink)]">
                  {label}
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="mt-8 border-y border-[var(--line)] py-5">
        <Label>Cactus lookalikes</Label>
        <div className="mt-3 grid gap-3 md:grid-cols-3">
          {cactusLookalikes.map(([group, key, copy]) => (
            <article key={group} className="border-l-2 border-[var(--cactus)] pl-3">
              <h3 className="font-semibold text-[var(--ink)]">{group}</h3>
              <p className="mt-1 text-sm text-[var(--mineral)]">{key}</p>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">{copy}</p>
            </article>
          ))}
        </div>
      </section>
    </section>
  );
}

export function FamilyRoutePage({ record }: { record: FamilyRecord }) {
  return (
    <RouteShell>
      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-8 sm:px-8 lg:grid-cols-[340px_minmax(0,1fr)]">
        <FamilyLedger selectedFamilySlug={record.family.slug} />
        <FamilyDetailView record={record} />
      </section>
      <ReferenceDesk />
    </RouteShell>
  );
}

export function RegionRoutePage({ region }: { region: AtlasRegion }) {
  return (
    <RouteShell>
      <section className="mx-auto grid max-w-7xl gap-5 px-5 py-8 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="min-w-0 space-y-5">
          <RegionMap selectedRegionId={region.id} />
          <RegionDetailView region={region} />
        </div>
        <RegionList selectedRegionId={region.id} />
      </section>
      <ReferenceDesk />
    </RouteShell>
  );
}

export function SpeciesRoutePage({ item, returnTarget }: { item: SpeciesItem; returnTarget: ReturnTarget }) {
  return (
    <RouteShell>
      <section className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
        <SpeciesDetailPage item={item} returnTarget={returnTarget} />
      </section>
      <ReferenceDesk />
    </RouteShell>
  );
}
