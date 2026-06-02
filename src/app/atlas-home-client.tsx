"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type FocusEvent, type MouseEventHandler, type ReactNode } from "react";
import { atlasRegions, cactusSpecies, familyGroups, type AtlasRegion, type RegionId } from "./atlas-data";
import { regionDossierPhotos, type RegionDossierPhoto } from "./region-dossier-photos";

const defaultHomeRegionId: RegionId = "mexico-central-america";
const familyLabelBySlug = new Map(familyGroups.flatMap((group) => group.families.map((family) => [family.slug, family.common] as const)));
const regionMapStyles: Record<RegionId, { label: string; fill: string; stroke: string; soft: string }> = {
  "north-america": {
    label: "北美荒漠与山麓",
    fill: "#f0c25c",
    stroke: "#fff1b3",
    soft: "#87651d",
  },
  "mexico-central-america": {
    label: "墨西哥与中美干灌丛",
    fill: "#ffbd38",
    stroke: "#fff7c6",
    soft: "#76511a",
  },
  "south-america": {
    label: "南美干谷与海岸雾漠",
    fill: "#72cfd2",
    stroke: "#c8fbf2",
    soft: "#2f7d86",
  },
  "southern-africa": {
    label: "南部非洲冬雨区与卡鲁",
    fill: "#efc447",
    stroke: "#fff0a2",
    soft: "#7d6420",
  },
  "east-africa-arabia": {
    label: "东非、阿拉伯与撒哈拉旱地",
    fill: "#ee8350",
    stroke: "#ffd4b8",
    soft: "#93412c",
  },
  "madagascar-socotra": {
    label: "马达加斯加与索科特拉岛屿干林",
    fill: "#e6c180",
    stroke: "#ffe4b5",
    soft: "#725935",
  },
  "central-asia-china": {
    label: "中亚与中国西北盐碱沙地",
    fill: "#77c5d5",
    stroke: "#c8f3f8",
    soft: "#407987",
  },
  "mediterranean-coasts": {
    label: "地中海、海岸沙地与干热荒漠地",
    fill: "#d6e36a",
    stroke: "#f3ffc2",
    soft: "#6b7d35",
  },
};

const regionDossiers: Record<
  RegionId,
  {
    extent: string;
    basis: string;
    climateType: string;
    elevation: string;
    rainfall: string;
    warmMonth: string;
    coolMonth: string;
    traits: [string, string, string, string];
  }
> = {
  "north-america": {
    extent: "约 86 万 km²",
    basis: "Sonoran / Mojave / Chihuahuan deserts",
    climateType: "温带荒漠",
    elevation: "0-2,500 m",
    rainfall: "75-500 mm",
    warmMonth: "26-39 °C",
    coolMonth: "0-14 °C",
    traits: ["柱状仙人掌", "桶状强刺", "硬叶莲座", "雨后短命草本"],
  },
  "mexico-central-america": {
    extent: "约 49 万 km²",
    basis: "Mexican matorral + dry forests",
    climateType: "热带-亚热带干灌丛",
    elevation: "0-2,000 m",
    rainfall: "250-900 mm",
    warmMonth: "28-34 °C",
    coolMonth: "12-18 °C",
    traits: ["石灰岩球体", "活岩拟态", "团扇节片", "块茎休眠"],
  },
  "south-america": {
    extent: "约 76 万 km²",
    basis: "Atacama / Sechura / High & Low Monte",
    climateType: "雾漠与雨影干谷",
    elevation: "0-3,200 m",
    rainfall: "0-600 mm",
    warmMonth: "22-30 °C",
    coolMonth: "8-16 °C",
    traits: ["雾水利用", "低姿态球体", "岩坡灌丛", "糙毛短生草本"],
  },
  "southern-africa": {
    extent: "约 65 万 km²",
    basis: "Namib / Succulent Karoo / Nama-Gariep Karoo",
    climateType: "冬雨半干旱",
    elevation: "0-1,800 m",
    rainfall: "20-350 mm",
    warmMonth: "24-32 °C",
    coolMonth: "6-13 °C",
    traits: ["叶窗", "砾石拟态", "冬雨节律", "雾水补给"],
  },
  "east-africa-arabia": {
    extent: "约 1,160 万 km²",
    basis: "Sahara + Arabian deserts + Horn drylands",
    climateType: "热带荒漠与旱灌丛",
    elevation: "0-2,700 m",
    rainfall: "0-500 mm",
    warmMonth: "30-42 °C",
    coolMonth: "10-20 °C",
    traits: ["膨大茎基", "乳汁防御", "树脂防御", "落叶避旱"],
  },
  "madagascar-socotra": {
    extent: "约 28 万 km²",
    basis: "Madagascar drylands + Socotra xeric shrublands",
    climateType: "岛屿季旱林与刺林",
    elevation: "0-1,500 m",
    rainfall: "150-1,500 mm",
    warmMonth: "27-33 °C",
    coolMonth: "16-22 °C",
    traits: ["刺状短枝", "瓶状树干", "岛屿特有", "块根藤本"],
  },
  "central-asia-china": {
    extent: "约 366 万 km²",
    basis: "Taklimakan / Gobi / Alashan / Central Asian deserts",
    climateType: "大陆性盐碱荒漠",
    elevation: "200-3,500 m",
    rainfall: "50-250 mm",
    warmMonth: "24-36 °C",
    coolMonth: "-18-6 °C",
    traits: ["耐盐排盐", "同化枝", "深根固沙", "戈壁冲积扇"],
  },
  "mediterranean-coasts": {
    extent: "约 121 万 km²",
    basis: "Mediterranean woodlands, scrub, dry steppe, islands",
    climateType: "地中海夏旱",
    elevation: "0-1,600 m",
    rainfall: "200-700 mm",
    warmMonth: "24-32 °C",
    coolMonth: "6-14 °C",
    traits: ["夏旱休眠", "海岸固沙", "盐腺/耐盐", "干热扰动地"],
  },
};

const regionById = new Map(atlasRegions.map((region) => [region.id, region]));
const speciesById = new Map(cactusSpecies.map((species) => [species.id, species]));

function regionHref(id: RegionId) {
  return `/regions/${id}`;
}

function getRegionFamilyLabels(region: AtlasRegion) {
  return region.familySlugs.map((slug) => familyLabelBySlug.get(slug) ?? slug);
}

function getFeaturedSpeciesForRegion(region: AtlasRegion) {
  const featuredId = region.id === "mexico-central-america" ? "astrophytum-myriostigma" : region.speciesIds[0];
  return featuredId ? speciesById.get(featuredId) : undefined;
}
const homeMapZoomScales = [1, 1.12, 1.26] as const;
type HomeMapLayer = "terrain" | "outline";

function projectHomeLongitude(longitude: number) {
  return Number((((longitude + 180) / 360) * 960).toFixed(1));
}

function projectHomeLatitude(latitude: number) {
  return Number((((90 - latitude) / 180) * 520).toFixed(1));
}

const longitudeTicks = [
  { label: "150°W", longitude: -150 },
  { label: "120°W", longitude: -120 },
  { label: "90°W", longitude: -90 },
  { label: "60°W", longitude: -60 },
  { label: "30°W", longitude: -30 },
  { label: "0°", longitude: 0 },
  { label: "30°E", longitude: 30 },
  { label: "60°E", longitude: 60 },
  { label: "90°E", longitude: 90 },
  { label: "120°E", longitude: 120 },
].map((tick) => ({ ...tick, x: projectHomeLongitude(tick.longitude) }));

const latitudeTicks = [
  { label: "60°N", latitude: 60 },
  { label: "30°N", latitude: 30 },
  { label: "0°", latitude: 0 },
  { label: "30°S", latitude: -30 },
  { label: "60°S", latitude: -60 },
].map((tick) => ({ ...tick, y: projectHomeLatitude(tick.latitude) }));

function Icon({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`size-4 shrink-0 fill-none stroke-current stroke-[1.8] ${className}`}
    >
      {children}
    </svg>
  );
}

function LayerIcon() {
  return (
    <Icon>
      <path d="m12 4 8 4-8 4-8-4 8-4Z" />
      <path d="m4 12 8 4 8-4" />
      <path d="m4 16 8 4 8-4" />
    </Icon>
  );
}

function InfoIcon() {
  return (
    <Icon>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10v6" />
      <path d="M12 7.4v.1" />
    </Icon>
  );
}

function ChevronIcon({ direction }: { direction: "left" | "right" }) {
  return (
    <Icon>
      {direction === "left" ? <path d="m15 18-6-6 6-6" /> : <path d="m9 6 6 6-6 6" />}
    </Icon>
  );
}

function CloseIcon() {
  return (
    <Icon>
      <path d="M6 6l12 12" />
      <path d="M18 6 6 18" />
    </Icon>
  );
}

function OpenIcon() {
  return (
    <Icon>
      <path d="M9 5H5v14h14v-4" />
      <path d="M13 5h6v6" />
      <path d="m10 14 9-9" />
    </Icon>
  );
}

function RainIcon() {
  return (
    <Icon>
      <path d="M8 14c-2.3 0-4-1.5-4-3.7C4 8.1 5.7 6.5 7.9 6.5 8.8 4.7 10.2 4 12 4c2.5 0 4.2 1.5 4.7 3.8C18.6 8.2 20 9.5 20 11.3c0 1.6-1.1 2.7-2.7 2.7" />
      <path d="m8 18 1.3-2.2" />
      <path d="m12 20 1.3-2.2" />
      <path d="m16 18 1.3-2.2" />
    </Icon>
  );
}

function ThermometerIcon() {
  return (
    <Icon>
      <path d="M14 14.8a4 4 0 1 1-4 0V5a2 2 0 0 1 4 0v9.8Z" />
      <path d="M12 7v7" />
    </Icon>
  );
}

function MountainIcon() {
  return (
    <Icon>
      <path d="m3 18 7-12 4 7 2-3 5 8H3Z" />
      <path d="m10 6 1.8 3H8.2" />
    </Icon>
  );
}

function RockIcon() {
  return (
    <Icon>
      <path d="m4 17 3-8 5-3 5 3 3 8-4 3H8l-4-3Z" />
      <path d="m7 9 4 3 6-3" />
      <path d="m11 12-3 8" />
    </Icon>
  );
}

function FlowerIcon() {
  return (
    <Icon>
      <path d="M12 13c2.8 0 5-2.2 5-5-2.8 0-5 2.2-5 5Z" />
      <path d="M12 13c-2.8 0-5-2.2-5-5 2.8 0 5 2.2 5 5Z" />
      <path d="M12 13c0-2.8 2.2-5 5-5" />
      <path d="M12 13c0-2.8-2.2-5-5-5" />
      <path d="M12 13v7" />
    </Icon>
  );
}

function SparkIcon() {
  return (
    <Icon>
      <path d="M12 3v5" />
      <path d="M12 16v5" />
      <path d="M3 12h5" />
      <path d="M16 12h5" />
      <path d="m6.6 6.6 2.8 2.8" />
      <path d="m14.6 14.6 2.8 2.8" />
      <path d="m17.4 6.6-2.8 2.8" />
      <path d="m9.4 14.6-2.8 2.8" />
    </Icon>
  );
}

function SurfaceButton({
  children,
  className = "",
  disabled = false,
  onClick,
  pressed,
  title,
}: {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
  pressed?: boolean;
  title: string;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={pressed}
      disabled={disabled}
      onClick={onClick}
      className={`grid size-8 place-items-center border border-[#cbd3cc] bg-[#faf9f2]/92 text-[#27352f] shadow-sm transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285b47] disabled:cursor-not-allowed disabled:opacity-45 ${className}`}
    >
      {children}
    </button>
  );
}

function MetricTile({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="min-w-0 border-b border-[#d9ddd6] px-3 py-2 last:border-b-0 sm:border-b-0 sm:border-r sm:py-0 sm:last:border-r-0">
      <dt className="text-[11px] leading-4 text-[#6b746f]">{label}</dt>
      <dd className="mt-1 text-sm font-semibold leading-5 text-[#1f2d28]">{value}</dd>
    </div>
  );
}

function DataChip({
  icon,
  label,
  value,
}: {
  icon: ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="grid min-w-0 grid-cols-[18px_1fr] gap-2 border-r border-[#d9ddd6] px-3 py-2 last:border-r-0">
      <span className="mt-0.5 text-[#52655b]">{icon}</span>
      <span className="min-w-0">
        <span className="block truncate text-[11px] text-[#6b746f]">{label}</span>
        <span className="block truncate text-xs font-semibold text-[#1f2d28]">{value}</span>
      </span>
    </div>
  );
}

function TraitChip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-2 border border-[#dde1da] bg-white px-3 py-1.5 text-xs text-[#3c4742]">
      <span className="text-[#66776e]">{icon}</span>
      <span className="min-w-0 leading-4">{children}</span>
    </span>
  );
}

function RegionPhotoCarousel({ photos, regionTitle }: { photos: RegionDossierPhoto[]; regionTitle: string }) {
  const [photoIndex, setPhotoIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const currentPhoto = photos[photoIndex] ?? photos[0];

  useEffect(() => {
    if (photos.length <= 1 || isPaused) {
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      setPhotoIndex((current) => (current + 1) % photos.length);
    }, 5200);

    return () => window.clearInterval(timer);
  }, [isPaused, photos.length]);

  function showPreviousPhoto() {
    setPhotoIndex((current) => (current - 1 + photos.length) % photos.length);
  }

  function showNextPhoto() {
    setPhotoIndex((current) => (current + 1) % photos.length);
  }

  function resumeAfterFocusLeaves(event: FocusEvent<HTMLElement>) {
    if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
      setIsPaused(false);
    }
  }

  return (
    <figure
      className="shrink-0 overflow-hidden border border-[#d6dbd4] bg-[#e7e6dc]"
      onBlur={resumeAfterFocusLeaves}
      onFocus={() => setIsPaused(true)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="relative aspect-[16/7]">
        <Image
          key={currentPhoto.src}
          src={currentPhoto.src}
          alt={currentPhoto.alt}
          width={1280}
          height={720}
          priority
          sizes="(min-width: 1024px) 420px, 100vw"
          className="h-full w-full object-cover"
        />
        <div className="absolute inset-x-3 top-3 flex items-center justify-between">
          <button
            type="button"
            onClick={showPreviousPhoto}
            aria-label={`查看${regionTitle}上一张真实照片`}
            className="grid size-8 place-items-center border border-white/70 bg-[#1f2d28]/70 text-white shadow-sm backdrop-blur transition hover:bg-[#1f2d28]/86 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ChevronIcon direction="left" />
          </button>
          <button
            type="button"
            onClick={showNextPhoto}
            aria-label={`查看${regionTitle}下一张真实照片`}
            className="grid size-8 place-items-center border border-white/70 bg-[#1f2d28]/70 text-white shadow-sm backdrop-blur transition hover:bg-[#1f2d28]/86 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            <ChevronIcon direction="right" />
          </button>
        </div>
        <div className="absolute left-1/2 top-3 -translate-x-1/2 border border-white/60 bg-[#1f2d28]/70 px-2 py-1 font-mono text-[11px] leading-none text-white shadow-sm backdrop-blur">
          {String(photoIndex + 1).padStart(2, "0")} / {String(photos.length).padStart(2, "0")}
        </div>
        <div className="absolute bottom-3 left-3 flex gap-1.5">
          {photos.map((photo, index) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => setPhotoIndex(index)}
              aria-label={`查看${regionTitle}照片 ${index + 1} / ${photos.length}`}
              aria-pressed={index === photoIndex}
              className={`size-2.5 rounded-full border border-white/80 shadow-sm transition ${
                index === photoIndex ? "bg-white" : "bg-[#1f2d28]/54 hover:bg-white/70"
              }`}
            />
          ))}
        </div>
      </div>
      <figcaption className="grid min-h-9 grid-cols-[minmax(0,1fr)_minmax(92px,auto)] items-center gap-3 border-t border-[#d6dbd4] bg-[#fbfaf4] px-3 py-2 text-[11px] leading-4 text-[#5f6d66]">
        <span className="min-w-0 truncate font-medium text-[#34423c]">{currentPhoto.caption}</span>
        <a
          href={currentPhoto.source}
          target="_blank"
          rel="noreferrer"
          className="min-w-0 truncate text-right text-[#6b746f] underline-offset-2 hover:text-[#285b47] hover:underline"
        >
          {currentPhoto.credit} · {currentPhoto.license}
        </a>
      </figcaption>
    </figure>
  );
}

function InteractiveHomeMap({
  selectedRegionId,
  onRegionSelect,
}: {
  selectedRegionId: RegionId;
  onRegionSelect: (regionId: RegionId) => void;
}) {
  const [mapLayer, setMapLayer] = useState<HomeMapLayer>("terrain");
  const [zoomLevel, setZoomLevel] = useState(0);
  const zoomScale = homeMapZoomScales[zoomLevel] ?? 1;
  const zoomTransform = `translate(${480 - 480 * zoomScale} ${260 - 260 * zoomScale}) scale(${zoomScale})`;
  const showingTerrain = mapLayer === "terrain";
  const selectedRegion = regionById.get(selectedRegionId) ?? atlasRegions[0];
  const selectedFamilies = getRegionFamilyLabels(selectedRegion);
  const selectedSpecies = selectedRegion.speciesIds.map((id) => speciesById.get(id)).filter((item) => Boolean(item));

  return (
    <div className="relative aspect-[1100/759] h-full min-h-[340px] overflow-hidden bg-[#ebe9df] lg:aspect-auto lg:min-h-0">
      <div
        className="absolute inset-[17px] z-0 overflow-hidden border border-[#c7cec7] bg-[#153d3d]"
        style={{ transform: `scale(${zoomScale})`, transformOrigin: "center" }}
      >
        {showingTerrain ? (
          <Image
            src="/world-map-satellite-hd.webp"
            alt=""
            width={2400}
            height={1300}
            priority
            unoptimized
            sizes="(min-width: 1024px) 1067px, 100vw"
            className="h-full w-full object-fill"
          />
        ) : null}
      </div>
      <div className="pointer-events-auto absolute left-[31px] top-[31px] z-30">
        <button
          type="button"
          title={showingTerrain ? "切换为轮廓底图" : "切换为地形底图"}
          aria-label={showingTerrain ? "切换为轮廓底图" : "切换为地形底图"}
          aria-pressed={showingTerrain}
          onClick={() => setMapLayer((current) => (current === "terrain" ? "outline" : "terrain"))}
          className="inline-flex h-9 items-center gap-2 border border-[#cbd3cc] bg-[#faf9f2]/96 px-3 text-xs font-semibold text-[#25342e] shadow-sm transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285b47]"
        >
          <LayerIcon />
          {showingTerrain ? "地形" : "轮廓"}
          <ChevronIcon direction="right" />
        </button>
      </div>

      <div className="absolute right-[31px] top-[31px] z-20 hidden items-center gap-2 border border-[#cbd3cc] bg-[#faf9f2]/92 px-3 py-2 text-xs font-semibold text-[#52635b] shadow-sm sm:inline-flex">
        {atlasRegions.length} 个生态区 / {cactusSpecies.length} 个完整品种
        <InfoIcon />
      </div>

      <div className="pointer-events-none absolute inset-x-[17px] top-[4px] z-10 hidden h-3 font-mono text-[9px] text-[#6d766f] lg:block">
        {longitudeTicks.map((tick) => (
          <span key={tick.label} className="absolute -translate-x-1/2" style={{ left: `${(tick.x / 960) * 100}%` }}>
            {tick.label}
          </span>
        ))}
      </div>

      <div className="pointer-events-none absolute left-0 top-[17px] z-10 hidden h-[calc(100%-34px)] w-6 font-mono text-[9px] text-[#6d766f] lg:block">
        {latitudeTicks.map((tick) => (
          <span key={tick.label} className="absolute -translate-y-1/2" style={{ top: `${(tick.y / 520) * 100}%` }}>
            {tick.label}
          </span>
        ))}
      </div>

      <svg
        viewBox="0 0 960 520"
        preserveAspectRatio="none"
        aria-label="万植图谱沙生植物专题交互地图"
        className="absolute inset-[17px] z-10 block h-[calc(100%-34px)] w-[calc(100%-34px)]"
      >
        <defs>
          <mask id="home-map-land-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="960" height="520" style={{ maskType: "alpha" }}>
            <image href="/world-map-land-mask.png" x="0" y="0" width="960" height="520" preserveAspectRatio="none" />
          </mask>
        </defs>

        <g transform={zoomTransform}>
          {!showingTerrain ? (
            <image
              href="/world-map-base.svg"
              x="0"
              y="0"
              width="960"
              height="520"
              preserveAspectRatio="none"
              opacity="0.9"
              className="pointer-events-none"
            />
          ) : null}

          <g opacity={showingTerrain ? 0.16 : 0.24} stroke="#f1ead7" strokeWidth="0.52">
            {longitudeTicks.map((tick) => (
              <path key={`home-v-${tick.label}`} d={`M${tick.x} 0V520`} />
            ))}
            {latitudeTicks.map((tick) => (
              <path key={`home-h-${tick.label}`} d={`M0 ${tick.y}H960`} />
            ))}
          </g>

          {atlasRegions.map((region) => {
            const active = region.id === selectedRegionId;
            const style = regionMapStyles[region.id];
            const selectRegion = () => onRegionSelect(region.id);

            return (
              <g key={region.id} className="group cursor-pointer outline-none" pointerEvents="all">
                <g mask="url(#home-map-land-mask)">
                  <path
                    d={region.map.path}
                    fill={style.fill}
                    fillRule="nonzero"
                    stroke="none"
                    opacity={active ? 0.98 : 0.34}
                    pointerEvents="visiblePainted"
                    className="transition duration-200 group-hover:opacity-[0.64] group-focus-within:opacity-[0.72]"
                    onClick={selectRegion}
                  />
                  <path
                    d={region.map.path}
                    fill="none"
                    stroke={active ? "#fff4d8" : style.stroke}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={active ? 5.2 : 1.1}
                    opacity={active ? 0.98 : 0.45}
                    className="pointer-events-none transition duration-200 group-hover:opacity-75 group-focus-within:opacity-80"
                  />
                  <path
                    d={region.map.path}
                    fill="none"
                    stroke={active ? "#20342d" : style.soft}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={active ? 1.5 : 0.45}
                    opacity={active ? 0.58 : 0.24}
                    className="pointer-events-none"
                  />
                </g>
                <circle
                  cx={region.map.markerX}
                  cy={region.map.markerY}
                  r={active ? 7.5 : 4.4}
                  fill={active ? "#20342d" : "#f7f3e7"}
                  opacity={active ? 0.96 : 0.72}
                  stroke={active ? "#fff5c5" : "#26342f"}
                  strokeWidth={active ? 2.4 : 0.9}
                  className="transition group-hover:opacity-100 group-focus-within:opacity-100"
                  onClick={selectRegion}
                />
                <circle
                  cx={region.map.markerX}
                  cy={region.map.markerY}
                  r={active ? 2.7 : 1.7}
                  fill={active ? style.stroke : style.fill}
                  className="pointer-events-none"
                />
                <path
                  d={region.map.path}
                  fill="rgba(255,255,255,0.001)"
                  fillRule="nonzero"
                  role="button"
                  tabIndex={0}
                  aria-label={`选择${region.title}`}
                  aria-pressed={active}
                  data-region-id={region.id}
                  data-selected={active ? "true" : "false"}
                  stroke="transparent"
                  strokeWidth="3"
                  pointerEvents="all"
                  className="outline-none transition group-hover:fill-white/[0.05] focus-visible:fill-white/[0.08] focus-visible:stroke-white/70"
                  onClick={selectRegion}
                  onKeyDown={(event) => {
                    if (event.key === " " || event.key === "Enter") {
                      event.preventDefault();
                      selectRegion();
                    }
                  }}
                />
              </g>
            );
          })}
        </g>
      </svg>

      <div className="pointer-events-none absolute bottom-[31px] right-[31px] z-20 hidden max-w-[330px] border border-[#cbd3cc] bg-[#faf9f2]/94 px-3 py-2 text-[#25342e] shadow-sm backdrop-blur md:block">
        <div className="flex items-center justify-between gap-3">
          <span className="text-[11px] font-semibold text-[#52635b]">选区科属</span>
          <span className="font-mono text-[10px] text-[#6b746f]">{selectedFamilies.length} 科 / {selectedSpecies.length} 详种</span>
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {selectedFamilies.slice(0, 5).map((family) => (
            <span key={family} className="border border-[#d8ddd6] bg-white/78 px-2 py-1 text-[11px] font-semibold text-[#34423c]">
              {family}
            </span>
          ))}
          {selectedFamilies.length > 5 ? <span className="px-1 py-1 text-[11px] text-[#6b746f]">+{selectedFamilies.length - 5}</span> : null}
        </div>
      </div>

      <div className="absolute bottom-[56px] left-[31px] z-20 grid overflow-hidden border border-[#cbd3cc] bg-[#faf9f2]/92 text-[#25342e] shadow-sm">
        <SurfaceButton
          title="放大地图"
          disabled={zoomLevel >= homeMapZoomScales.length - 1}
          onClick={() => setZoomLevel((current) => Math.min(current + 1, homeMapZoomScales.length - 1))}
          className="border-0 border-b border-[#cbd3cc] shadow-none"
        >
          <span className="text-xl leading-none">+</span>
        </SurfaceButton>
        <SurfaceButton
          title="缩小地图"
          disabled={zoomLevel <= 0}
          onClick={() => setZoomLevel((current) => Math.max(current - 1, 0))}
          className="border-0 border-b border-[#cbd3cc] shadow-none"
        >
          <span className="text-xl leading-none">-</span>
        </SurfaceButton>
        <SurfaceButton
          title="重置地图视图"
          onClick={() => {
            setZoomLevel(0);
            setMapLayer("terrain");
          }}
          className="border-0 shadow-none"
        >
          <span className="text-lg leading-none">⌾</span>
        </SurfaceButton>
      </div>

      <div className="pointer-events-none absolute bottom-[31px] left-[31px] z-20 hidden overflow-hidden border border-[#cbd3cc] bg-[#faf9f2]/92 text-[10px] font-medium text-[#52635b] shadow-sm sm:block">
        <div className="border-b border-[#cbd3cc] px-2 py-1">3000 km</div>
        <div className="px-2 py-1">2000 mi</div>
      </div>
    </div>
  );
}

function RegionSelectionRail({
  selectedRegionId,
  onRegionSelect,
}: {
  selectedRegionId: RegionId;
  onRegionSelect: (regionId: RegionId) => void;
}) {
  return (
    <section
      id="regions"
      aria-label="地区选择"
      className="border-t border-[#d7dbd5] bg-[#fbfaf4] px-4 py-3 sm:px-6"
    >
      <span id="guide" className="sr-only">
        地区选择指南
      </span>
      <div className="grid gap-3 md:grid-cols-[86px_minmax(0,1fr)] md:items-center">
        <div className="shrink-0">
          <h2 className="text-base font-semibold text-[#1f2d28]">地区选择</h2>
          <p className="mt-1 text-xs text-[#6b746f]">{atlasRegions.length} 个生态区</p>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 md:pb-0 lg:grid lg:grid-cols-8 lg:overflow-visible">
          {atlasRegions.map((region, index) => {
            const active = region.id === selectedRegionId;

            return (
              <button
                key={region.id}
                type="button"
                aria-pressed={active}
                onClick={() => onRegionSelect(region.id)}
                className={`grid h-[68px] w-[176px] shrink-0 grid-cols-[26px_1fr_18px] gap-2 border px-3 py-2 text-left transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285b47] sm:w-[188px] lg:w-auto ${
                  active ? "border-[#285b47] bg-white shadow-[inset_0_0_0_1px_#285b47]" : "border-[#d8ddd6] bg-white/72 hover:bg-white"
                }`}
              >
                <span className={`font-mono text-xs font-semibold ${active ? "text-[#285b47]" : "text-[#6f7972]"}`}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="min-w-0">
                  <span className="line-clamp-2 block text-sm font-semibold leading-5 text-[#26342f]">{region.title}</span>
                </span>
                <span
                  className={`mt-0.5 grid size-4 place-items-center rounded-full text-[10px] font-semibold ${
                    active ? "bg-[#285b47] text-white" : "bg-transparent text-transparent"
                  }`}
                  aria-hidden="true"
                >
                  ✓
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function RegionDossier({
  region,
  selectedIndex,
  onReturnToMap,
  onRegionSelect,
}: {
  region: AtlasRegion;
  selectedIndex: number;
  onReturnToMap: () => void;
  onRegionSelect: (regionId: RegionId) => void;
}) {
  const previousRegion = atlasRegions[(selectedIndex - 1 + atlasRegions.length) % atlasRegions.length];
  const nextRegion = atlasRegions[(selectedIndex + 1) % atlasRegions.length];
  const firstMicrohabitat = region.microhabitats[0] ?? "旱生灌丛";
  const secondMicrohabitat = region.microhabitats[1] ?? "岩坡薄土";
  const dossier = regionDossiers[region.id];
  const photos = regionDossierPhotos[region.id];
  const familyLabels = getRegionFamilyLabels(region);
  const featuredSpecies = getFeaturedSpeciesForRegion(region);

  return (
    <aside
      aria-label={`${region.title}区域档案`}
      className="flex min-h-0 flex-col border-l border-[#d7dbd5] bg-[#fbfaf4] lg:max-h-full"
    >
      <div className="sticky top-0 z-10 flex shrink-0 items-center justify-between border-b border-[#d7dbd5] bg-[#fbfaf4]/96 px-4 py-4 backdrop-blur sm:px-5">
        <h2 className="text-base font-semibold text-[#1f2d28]">区域档案</h2>
        <div className="flex items-center gap-2 text-[#1f2d28]">
          <SurfaceButton title="上一个地区" onClick={() => onRegionSelect(previousRegion.id)}>
            <ChevronIcon direction="left" />
          </SurfaceButton>
          <SurfaceButton title="下一个地区" onClick={() => onRegionSelect(nextRegion.id)}>
            <ChevronIcon direction="right" />
          </SurfaceButton>
          <SurfaceButton title="回到首页地图" onClick={onReturnToMap}>
            <CloseIcon />
          </SurfaceButton>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-2 overflow-auto px-4 py-3 sm:px-5">
        <header>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-baseline gap-3">
                <span className="font-mono text-2xl font-semibold text-[#1f2d28]">{String(selectedIndex + 1).padStart(2, "0")}</span>
                <h1 className="min-w-0 text-2xl font-semibold leading-tight text-[#1f2d28] sm:text-[28px]">{region.title}</h1>
              </div>
            </div>
            <span className="shrink-0 border border-[#abc8b4] bg-[#ecf5ef] px-2 py-1 text-xs font-semibold text-[#285b47]">已选中</span>
          </div>
          <p className="mt-3 text-sm font-semibold leading-6 text-[#34423c]">{region.summary}</p>
        </header>

        <RegionPhotoCarousel key={region.id} photos={photos} regionTitle={region.title} />

        <dl className="grid border-y border-[#d7dbd5] py-2 sm:grid-cols-3">
          <MetricTile label="代表面积" value={dossier.extent} />
          <MetricTile label="气候类型" value={dossier.climateType} />
          <MetricTile label="典型海拔" value={dossier.elevation} />
        </dl>

        <section className="grid gap-2 border-b border-[#d7dbd5] pb-2">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-[#1f2d28]">科属线索</h3>
            <span className="font-mono text-[11px] text-[#6b746f]">{familyLabels.length} 科 / {region.speciesIds.length} 详种</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {familyLabels.slice(0, 6).map((family) => (
              <span key={family} className="border border-[#dde1da] bg-white px-2 py-1 text-xs font-semibold text-[#34423c]">
                {family}
              </span>
            ))}
            {familyLabels.length > 6 ? <span className="px-1 py-1 text-xs text-[#6b746f]">+{familyLabels.length - 6}</span> : null}
          </div>
          {featuredSpecies ? (
            <p className="text-xs leading-5 text-[#52615a]">
              地区页样板：仙人掌科 {"->"} 星球属 {"->"} <span className="font-semibold text-[#26342f]">{featuredSpecies.zh}</span>
            </p>
          ) : (
            <p className="text-xs leading-5 text-[#52615a]">地区页会继续展开科与属；此地区暂未补完整植物详页。</p>
          )}
        </section>

        <section className="grid gap-2">
          <h3 className="text-sm font-semibold text-[#1f2d28]">气候</h3>
          <p className="line-clamp-1 text-sm leading-5 text-[#52615a]">{region.climate}</p>
          <div className="grid border border-[#d7dbd5] bg-white/68 sm:grid-cols-3 [&>div]:py-1">
            <DataChip icon={<RainIcon />} label="典型年降水" value={dossier.rainfall} />
            <DataChip icon={<ThermometerIcon />} label="暖季均温" value={dossier.warmMonth} />
            <DataChip icon={<ThermometerIcon />} label="冷季均温" value={dossier.coolMonth} />
          </div>
        </section>

        <section className="grid gap-2">
          <h3 className="text-sm font-semibold text-[#1f2d28]">基质</h3>
          <p className="line-clamp-1 text-sm leading-5 text-[#52615a]">{region.substrate}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <TraitChip icon={<RockIcon />}>{firstMicrohabitat}</TraitChip>
            <TraitChip icon={<MountainIcon />}>{secondMicrohabitat}</TraitChip>
            <TraitChip icon={<SparkIcon />}>{region.microhabitats.at(-1) ?? "浅薄土壤"}</TraitChip>
            <TraitChip icon={<RainIcon />}>排水性强</TraitChip>
          </div>
        </section>

        <section className="grid gap-2">
          <h3 className="text-sm font-semibold text-[#1f2d28]">识别线索</h3>
          <p className="line-clamp-1 text-sm leading-5 text-[#52615a]">{region.signature}</p>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <TraitChip icon={<SparkIcon />}>{dossier.traits[0]}</TraitChip>
            <TraitChip icon={<FlowerIcon />}>{dossier.traits[1]}</TraitChip>
            <TraitChip icon={<RockIcon />}>{dossier.traits[2]}</TraitChip>
            <TraitChip icon={<SparkIcon />}>{dossier.traits[3]}</TraitChip>
          </div>
        </section>

        <p className="border-t border-[#d7dbd5] pt-2 text-[11px] leading-5 text-[#6b746f]">
          依据：{dossier.basis}。代表面积按 RESOLVE Ecoregions 2017 的 ecoregion_area_km2 合计取整；气候为典型范围，非全域平均。
        </p>
      </div>

      <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_48px] gap-3 border-t border-[#d7dbd5] bg-[#fbfaf4] px-4 py-3 sm:px-5">
        <Link
          href={regionHref(region.id)}
          className="inline-flex h-11 items-center justify-center border border-[#285b47] bg-[#285b47] px-4 text-sm font-semibold text-white transition hover:bg-[#214a3b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285b47]"
        >
          进入地区页
        </Link>
        <Link
          href={regionHref(region.id)}
          aria-label={`打开${region.title}地区页`}
          className="grid h-11 place-items-center border border-[#d7dbd5] bg-white text-[#26342f] transition hover:border-[#285b47] hover:text-[#285b47] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285b47]"
        >
          <OpenIcon />
        </Link>
      </div>
    </aside>
  );
}

export function AtlasHomeClient() {
  const [selectedRegionId, setSelectedRegionId] = useState<RegionId>(defaultHomeRegionId);
  const [mapInstance, setMapInstance] = useState(0);
  const mapRef = useRef<HTMLDivElement | null>(null);
  const dossierRef = useRef<HTMLDivElement | null>(null);
  const selectedRegion = useMemo(() => regionById.get(selectedRegionId) ?? atlasRegions[0], [selectedRegionId]);
  const selectedIndex = atlasRegions.findIndex((region) => region.id === selectedRegion.id);

  useEffect(() => {
    function restoreMapHitTargets(event: PageTransitionEvent) {
      if (event.persisted) {
        setMapInstance((current) => current + 1);
      }
    }

    window.addEventListener("pageshow", restoreMapHitTargets);
    return () => window.removeEventListener("pageshow", restoreMapHitTargets);
  }, []);

  function handleRegionSelect(regionId: RegionId) {
    setSelectedRegionId(regionId);

    if (window.matchMedia("(max-width: 1023px)").matches) {
      window.requestAnimationFrame(() => {
        dossierRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      });
    }
  }

  function handleReturnToMap() {
    window.requestAnimationFrame(() => {
      mapRef.current?.scrollIntoView({ block: "start", behavior: "smooth" });
      mapRef.current?.focus({ preventScroll: true });
    });
  }

  return (
    <section id="notes" className="grid min-h-[calc(100dvh-73px)] bg-[#f6f5ef] text-[#1f2d28] lg:h-[calc(100dvh-73px)] lg:grid-rows-[minmax(0,1fr)_111px]">
      <div className="grid min-h-0 lg:grid-cols-[minmax(0,1fr)_451px]">
        <div
          ref={mapRef}
          tabIndex={-1}
          className="min-w-0 p-4 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-6px] focus-visible:outline-[#285b47] sm:p-5 lg:min-h-0 lg:pb-[23px] lg:pl-[25px] lg:pr-[10px] lg:pt-[26px]"
        >
          <InteractiveHomeMap key={mapInstance} selectedRegionId={selectedRegion.id} onRegionSelect={handleRegionSelect} />
        </div>
        <div ref={dossierRef} className="min-w-0 lg:min-h-0">
          <RegionDossier
            region={selectedRegion}
            selectedIndex={selectedIndex}
            onReturnToMap={handleReturnToMap}
            onRegionSelect={handleRegionSelect}
          />
        </div>
      </div>
      <RegionSelectionRail selectedRegionId={selectedRegion.id} onRegionSelect={handleRegionSelect} />
    </section>
  );
}
