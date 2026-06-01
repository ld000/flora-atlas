"use client";

import Image from "next/image";
import { useMemo, useRef, useState, type MouseEventHandler, type ReactNode } from "react";
import { atlasRegions, cactusSpecies, type AtlasRegion, type RegionId } from "./atlas-data";
import { defaultRegionId, regionHref } from "./atlas-model";

const regionMapStyles: Record<RegionId, { label: string; fill: string; stroke: string; soft: string }> = {
  "north-america": {
    label: "北美荒漠与山麓",
    fill: "#e6cf93",
    stroke: "#f4d994",
    soft: "#8b6f30",
  },
  "mexico-central-america": {
    label: "墨西哥与中美干灌丛",
    fill: "#8c9271",
    stroke: "#f6f1da",
    soft: "#41532e",
  },
  "south-america": {
    label: "南美干谷与海岸雾漠",
    fill: "#8eb1b1",
    stroke: "#79a7b0",
    soft: "#3f7180",
  },
  "southern-africa": {
    label: "南部非洲冬雨区与卡鲁",
    fill: "#d7b85f",
    stroke: "#d9bd69",
    soft: "#806831",
  },
  "east-africa-arabia": {
    label: "东非、阿拉伯与撒哈拉旱地",
    fill: "#d98d5f",
    stroke: "#c66642",
    soft: "#8e4632",
  },
  "madagascar-socotra": {
    label: "马达加斯加与索科特拉岛屿干林",
    fill: "#d3c1a0",
    stroke: "#d6bf94",
    soft: "#705d42",
  },
  "central-asia-china": {
    label: "中亚与中国西北盐碱沙地",
    fill: "#9ab7bd",
    stroke: "#7aa2aa",
    soft: "#4f7880",
  },
  "mediterranean-coasts": {
    label: "地中海、海岸沙地与干热荒漠地",
    fill: "#b9c981",
    stroke: "#d8e4a6",
    soft: "#66783b",
  },
};

const regionDossierStats: Record<
  RegionId,
  {
    area: string;
    climateType: string;
    elevation: string;
    rainfall: string;
    warmMonth: string;
    coolMonth: string;
  }
> = {
  "north-america": {
    area: "310 万 km²",
    climateType: "温带荒漠",
    elevation: "0-2,500 m",
    rainfall: "80-450 mm",
    warmMonth: "26-39 °C",
    coolMonth: "0-14 °C",
  },
  "mexico-central-america": {
    area: "1,250 万 km²",
    climateType: "干热带半干旱",
    elevation: "0-2,000 m",
    rainfall: "150-800 mm",
    warmMonth: "28-34 °C",
    coolMonth: "12-18 °C",
  },
  "south-america": {
    area: "420 万 km²",
    climateType: "雾润干谷",
    elevation: "0-3,200 m",
    rainfall: "20-600 mm",
    warmMonth: "22-30 °C",
    coolMonth: "8-16 °C",
  },
  "southern-africa": {
    area: "180 万 km²",
    climateType: "冬雨半干旱",
    elevation: "0-1,800 m",
    rainfall: "80-350 mm",
    warmMonth: "24-32 °C",
    coolMonth: "6-13 °C",
  },
  "east-africa-arabia": {
    area: "1,900 万 km²",
    climateType: "热带荒漠",
    elevation: "0-2,700 m",
    rainfall: "25-300 mm",
    warmMonth: "30-42 °C",
    coolMonth: "10-20 °C",
  },
  "madagascar-socotra": {
    area: "95 万 km²",
    climateType: "岛屿季旱林",
    elevation: "0-1,500 m",
    rainfall: "250-900 mm",
    warmMonth: "27-33 °C",
    coolMonth: "16-22 °C",
  },
  "central-asia-china": {
    area: "1,100 万 km²",
    climateType: "大陆性盐碱荒漠",
    elevation: "200-3,500 m",
    rainfall: "50-250 mm",
    warmMonth: "24-36 °C",
    coolMonth: "-18-6 °C",
  },
  "mediterranean-coasts": {
    area: "520 万 km²",
    climateType: "地中海夏旱",
    elevation: "0-1,600 m",
    rainfall: "200-700 mm",
    warmMonth: "24-32 °C",
    coolMonth: "6-14 °C",
  },
};

const regionById = new Map(atlasRegions.map((region) => [region.id, region]));
const longitudeTicks = ["150°W", "120°W", "90°W", "60°W", "30°W", "0°", "30°E", "60°E", "90°E", "120°E"];
const latitudeTicks = ["60°N", "30°N", "0°", "30°S", "60°S"];
const homeMapZoomScales = [1, 1.12, 1.26] as const;
type HomeMapLayer = "terrain" | "outline";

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
    <div className="min-w-0 border-r border-[#d9ddd6] px-3 last:border-r-0">
      <dt className="text-[11px] leading-4 text-[#6b746f]">{label}</dt>
      <dd className="mt-1 truncate text-sm font-semibold text-[#1f2d28]">{value}</dd>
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
      <span className="truncate">{children}</span>
    </span>
  );
}

function MiniMap({ selectedRegionId }: { selectedRegionId: RegionId }) {
  return (
    <svg viewBox="0 0 960 520" aria-hidden="true" className="h-full w-full bg-[#f4f3ed]">
      <rect width="960" height="520" fill="#f4f3ed" />
      <image href="/world-map-base.svg" x="0" y="0" width="960" height="520" preserveAspectRatio="xMidYMid meet" opacity="0.72" />
      {atlasRegions.map((region) => {
        const active = region.id === selectedRegionId;
        const style = regionMapStyles[region.id];
        return (
          <path
            key={region.id}
            d={region.map.path}
            fill={active ? style.soft : "#cfd5cc"}
            stroke={active ? "#153629" : "#aeb8ae"}
            strokeWidth={active ? 7 : 1.2}
            opacity={active ? 0.88 : 0.28}
          />
        );
      })}
    </svg>
  );
}

function RegionPhoto({ region }: { region: AtlasRegion }) {
  return (
    <figure className="relative aspect-[16/7] shrink-0 overflow-hidden border border-[#d6dbd4] bg-[#e7e6dc]">
      <Image
        src="/region-dossier-arid-landscape.png"
        alt={`${region.title}山地旱生灌丛景观参考图`}
        width={1440}
        height={810}
        priority
        sizes="(min-width: 1024px) 420px, 100vw"
        className="h-full w-full object-cover"
      />
      <div className="absolute bottom-3 right-3 h-20 w-32 overflow-hidden border border-[#d6dbd4] bg-[#f4f3ed] shadow-[0_10px_24px_rgba(24,35,31,0.22)] sm:h-24 sm:w-40">
        <MiniMap selectedRegionId={region.id} />
      </div>
    </figure>
  );
}

function MapChromeLabel({
  x,
  y,
  children,
  active,
}: {
  x: number;
  y: number;
  children: ReactNode;
  active: boolean;
}) {
  return (
    <g className="hidden md:block">
      <rect
        x={x - (active ? 73 : 58)}
        y={y - 17}
        width={active ? 146 : 116}
        height="29"
        rx="2"
        fill={active ? "#20342d" : "#f7f6ef"}
        stroke={active ? "#ffffff" : "#cdd6cf"}
        strokeWidth={active ? 1.4 : 0.9}
        opacity={active ? 0.96 : 0.9}
      />
      <text
        x={x}
        y={y + 2}
        textAnchor="middle"
        className={`fill-current text-[11px] font-semibold ${active ? "text-white" : "text-[#2d3a35]"}`}
      >
        {children}
      </text>
    </g>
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

  return (
    <div className="relative aspect-[1100/759] h-full min-h-[340px] overflow-hidden bg-[#ebe9df] lg:aspect-auto lg:min-h-0">
      <div
        className="absolute inset-[17px] z-0 overflow-hidden border border-[#c7cec7] bg-[#153d3d]"
        style={{ transform: `scale(${zoomScale})`, transformOrigin: "center" }}
      >
        <Image
          src={showingTerrain ? "/world-map-satellite-hd.webp" : "/world-map-base.svg"}
          alt=""
          width={2400}
          height={1300}
          priority
          unoptimized
          sizes="(min-width: 1024px) 1067px, 100vw"
          className={`h-full w-full ${showingTerrain ? "object-fill" : "bg-[#153d3d] object-fill opacity-90"}`}
        />
      </div>
      <div className="absolute left-[31px] top-[31px] z-20">
        <button
          type="button"
          title={showingTerrain ? "切换为轮廓底图" : "切换为地形底图"}
          aria-label={showingTerrain ? "切换为轮廓底图" : "切换为地形底图"}
          aria-pressed={showingTerrain}
          onClick={() => setMapLayer((current) => (current === "terrain" ? "outline" : "terrain"))}
          className="inline-flex h-9 items-center gap-2 border border-[#cbd3cc] bg-[#faf9f2]/92 px-3 text-xs font-semibold text-[#25342e] shadow-sm transition hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285b47]"
        >
          <LayerIcon />
          图层
          <ChevronIcon direction="right" />
        </button>
      </div>

      <div className="absolute right-[31px] top-[31px] z-20 hidden items-center gap-2 border border-[#cbd3cc] bg-[#faf9f2]/92 px-3 py-2 text-xs font-semibold text-[#52635b] shadow-sm sm:inline-flex">
        {atlasRegions.length} 个生态区 / {cactusSpecies.length} 个完整品种
        <InfoIcon />
      </div>

      <div className="absolute left-[28px] top-[4px] z-10 hidden w-[calc(100%-56px)] justify-around px-8 text-[10px] text-[#66736c] lg:flex">
        {longitudeTicks.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>

      <div className="absolute left-0 top-[96px] z-10 hidden h-[calc(100%-186px)] flex-col justify-around text-[10px] text-[#66736c] lg:flex">
        {latitudeTicks.map((tick) => (
          <span key={tick}>{tick}</span>
        ))}
      </div>

      <svg
        viewBox="0 0 960 520"
        aria-label="万植图谱沙生植物专题交互地图"
        className="absolute inset-[17px] z-10 block h-[calc(100%-34px)] w-[calc(100%-34px)]"
      >
        <defs>
          <filter id="home-map-soften">
            <feGaussianBlur stdDeviation="0.35" />
          </filter>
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
              opacity="0.76"
              filter="url(#home-map-soften)"
              className="pointer-events-none"
            />
          ) : null}

          <g opacity={showingTerrain ? 0.2 : 0.28} stroke="#e6eadc" strokeWidth="0.65">
            {Array.from({ length: 9 }, (_, index) => (
              <path key={`home-v-${index}`} d={`M${96 + index * 96} 35V486`} />
            ))}
            {Array.from({ length: 5 }, (_, index) => (
              <path key={`home-h-${index}`} d={`M52 ${86 + index * 82}H908`} />
            ))}
          </g>

          {atlasRegions.map((region, index) => {
            const active = region.id === selectedRegionId;
            const style = regionMapStyles[region.id];

            return (
              <g
                key={region.id}
                role="button"
                tabIndex={0}
                aria-label={`选择${region.title}`}
                aria-pressed={active}
                data-region-id={region.id}
                data-selected={active ? "true" : "false"}
                className="group cursor-pointer outline-none"
                onClick={() => onRegionSelect(region.id)}
                onKeyDown={(event) => {
                  if (event.key === " " || event.key === "Enter") {
                    event.preventDefault();
                    onRegionSelect(region.id);
                  }
                }}
              >
                <path
                  d={region.map.path}
                  fill="none"
                  stroke="#fff7df"
                  strokeWidth={active ? 6.2 : 4.8}
                  opacity={active ? 0.3 : 0}
                  className="pointer-events-none transition duration-200 group-hover:opacity-40 group-focus-visible:opacity-75"
                />
                <path
                  d={region.map.path}
                  fill={style.fill}
                  stroke={active ? "#ffffff" : style.stroke}
                  strokeWidth={active ? 4.2 : 1.9}
                  opacity={active ? 0.56 : 0.32}
                  className="pointer-events-none transition duration-200 group-hover:opacity-60 group-focus-visible:opacity-75"
                />
                <path
                  d={region.map.path}
                  fill="none"
                  stroke={active ? "#1e2e28" : style.soft}
                  strokeWidth={active ? 1.9 : 1.1}
                  opacity={active ? 0.92 : 0.68}
                  className="pointer-events-none"
                />
                <circle
                  cx={region.map.markerX}
                  cy={region.map.markerY}
                  r={active ? 18 : 13}
                  fill={active ? "#f8f7ef" : "#f7f6ef"}
                  stroke={active ? "#20342d" : "#738077"}
                  strokeWidth={active ? 3.3 : 1.4}
                  className="transition"
                />
                <text
                  x={region.map.markerX}
                  y={region.map.markerY + 4}
                  textAnchor="middle"
                  className="pointer-events-none fill-[#1f2d28] text-[12px] font-bold"
                >
                  {String(index + 1).padStart(2, "0")}
                </text>
                <MapChromeLabel x={region.map.labelX} y={region.map.labelY} active={active}>
                  {style.label}
                </MapChromeLabel>
                <path
                  d={region.map.path}
                  fill="rgba(255,255,255,0.001)"
                  stroke="transparent"
                  strokeWidth="10"
                  className="transition group-hover:fill-white/[0.05] group-focus-visible:fill-white/[0.08] group-focus-visible:stroke-white/70"
                />
              </g>
            );
          })}
        </g>

        <g className="pointer-events-none">
          <rect x="788" y="395" width="134" height="80" rx="3" fill="#1d2f2a" stroke="#d5dccb" opacity="0.78" />
          <text x="804" y="416" className="fill-white text-[12px] font-semibold">
            生物气候带（简化）
          </text>
          {[
            ["球干荒漠", "#d98d5f"],
            ["干旱峡漠", "#d7b85f"],
            ["半干旱", "#b9c981"],
            ["干热季风/熔岩旱原", "#9ab7bd"],
          ].map(([label, color], index) => (
            <g key={label} transform={`translate(805 ${433 + index * 14})`}>
              <rect width="9" height="9" fill={color} opacity="0.9" />
              <text x="15" y="8" className="fill-white/90 text-[10px]">
                {label}
              </text>
            </g>
          ))}
          <text x="852" y="495" className="fill-white/64 text-[11px]">
            底图：NASA Blue Marble
          </text>
        </g>
      </svg>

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
  const thirdMicrohabitat = region.microhabitats[2] ?? "季节性花期";
  const stats = regionDossierStats[region.id];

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

        <RegionPhoto region={region} />

        <dl className="grid grid-cols-3 border-y border-[#d7dbd5] py-2">
          <MetricTile label="面积（约）" value={stats.area} />
          <MetricTile label="主要气候类型" value={stats.climateType} />
          <MetricTile label="典型海拔" value={stats.elevation} />
        </dl>

        <section className="grid gap-2">
          <h3 className="text-sm font-semibold text-[#1f2d28]">气候</h3>
          <p className="line-clamp-1 text-sm leading-5 text-[#52615a]">{region.climate}</p>
          <div className="grid border border-[#d7dbd5] bg-white/68 sm:grid-cols-3 [&>div]:py-1">
            <DataChip icon={<RainIcon />} label="年均降水" value={stats.rainfall} />
            <DataChip icon={<ThermometerIcon />} label="最暖月均温" value={stats.warmMonth} />
            <DataChip icon={<ThermometerIcon />} label="最冷月均温" value={stats.coolMonth} />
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
            <TraitChip icon={<SparkIcon />}>多刺灌木</TraitChip>
            <TraitChip icon={<FlowerIcon />}>多肉轴物</TraitChip>
            <TraitChip icon={<RockIcon />}>小叶/退化叶</TraitChip>
            <TraitChip icon={<SparkIcon />}>{thirdMicrohabitat}</TraitChip>
          </div>
        </section>

      </div>

      <div className="grid shrink-0 grid-cols-[minmax(0,1fr)_48px] gap-3 border-t border-[#d7dbd5] bg-[#fbfaf4] px-4 py-3 sm:px-5">
        <a
          href={regionHref(region.id)}
          className="inline-flex h-11 items-center justify-center border border-[#285b47] bg-[#285b47] px-4 text-sm font-semibold text-white transition hover:bg-[#214a3b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285b47]"
        >
          进入地区页
        </a>
        <a
          href={regionHref(region.id)}
          aria-label={`打开${region.title}地区页`}
          className="grid h-11 place-items-center border border-[#d7dbd5] bg-white text-[#26342f] transition hover:border-[#285b47] hover:text-[#285b47] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#285b47]"
        >
          <OpenIcon />
        </a>
      </div>
    </aside>
  );
}

export function AtlasHomeClient() {
  const [selectedRegionId, setSelectedRegionId] = useState<RegionId>(defaultRegionId);
  const mapRef = useRef<HTMLDivElement | null>(null);
  const dossierRef = useRef<HTMLDivElement | null>(null);
  const selectedRegion = useMemo(() => regionById.get(selectedRegionId) ?? atlasRegions[0], [selectedRegionId]);
  const selectedIndex = atlasRegions.findIndex((region) => region.id === selectedRegion.id);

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
          <InteractiveHomeMap selectedRegionId={selectedRegion.id} onRegionSelect={handleRegionSelect} />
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
