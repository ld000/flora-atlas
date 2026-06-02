import { ecoregionRings } from "./ecoregion-rings";

export type AtlasView = "families" | "genera" | "regions";
export type DetailView = "genera" | "regions";

export type GenusProfile = {
  name: string;
  zh?: string;
  note: string;
  regions: string[];
  examples?: string[];
  aliases?: string[];
};

export type GenusDetail = {
  summary: string;
  morphology: string;
  habitat: string;
  ecology: string;
  cultivation: string;
  taxonomy: string;
  fieldMarks: string[];
  featuredSpeciesId: string;
  drilldownNotes: string[];
};

export type FamilyEntry = {
  slug: string;
  family: string;
  common: string;
  commonAliases?: string[];
  trait: string;
  strategy: string;
  habitat: string;
  tags: string[];
  regions: string[];
  genera: GenusProfile[];
  taxonomyNote?: string;
};

export type FamilyGroup = {
  id: string;
  title: string;
  summary: string;
  families: FamilyEntry[];
};

export type CactusSpecies = {
  id: string;
  zh: string;
  scientific: string;
  genus: string;
  form: string;
  range: string;
  identification: string;
  adaptation: string;
  caution: string;
  tags: string[];
  aliases?: string[];
  note?: string;
};

export type SpeciesPortrait =
  | "saguaro"
  | "opuntia-pad"
  | "cholla"
  | "barrel"
  | "star-ball"
  | "mammillaria"
  | "ariocarpus"
  | "button"
  | "forest-segment"
  | "climbing-rib"
  | "rhipsalis";

export type SpeciesPalette = "sonoran" | "limestone" | "forest" | "rock" | "cultivated";

export type SpeciesVisual = {
  kind: "portrait";
  portrait: SpeciesPortrait;
  palette: SpeciesPalette;
  features: string[];
  alt: string;
  caption: string;
};

export type SpeciesCare = {
  light: string;
  water: string;
  soil: string;
  temperature: string;
  growthSeason: string;
  propagation: string;
};

export type SpeciesDetail = {
  family: string;
  summary: string;
  habitat: string;
  visual: SpeciesVisual;
  fieldMarks: string[];
  habit: string;
  care: SpeciesCare;
  conservation: string;
  confusion: string;
  taxonomy: string;
  relatedSpecies: string[];
  difficulty: string;
};

export type RegionId =
  | "north-america"
  | "mexico-central-america"
  | "south-america"
  | "southern-africa"
  | "east-africa-arabia"
  | "madagascar-socotra"
  | "central-asia-china"
  | "mediterranean-coasts";

export type AtlasRegion = {
  id: RegionId;
  title: string;
  subtitle: string;
  summary: string;
  climate: string;
  substrate: string;
  signature: string;
  microhabitats: string[];
  familySlugs: string[];
  speciesIds: string[];
  map: {
    path: string;
    labelX: number;
    labelY: number;
    markerX: number;
    markerY: number;
  };
};

const g = (
  name: string,
  zh: string,
  note: string,
  regions: string[],
  examples: string[] = [],
  aliases: string[] = [],
): GenusProfile => ({ name, zh, note, regions, examples, aliases });

type GeoPoint = [number, number];

const mapFrame = {
  left: 0,
  top: 0,
  width: 960,
  height: 520,
} as const;

function mapNumber(value: number) {
  return Number(value.toFixed(1));
}

function projectGeo([longitude, latitude]: GeoPoint): [number, number] {
  return [
    mapNumber(mapFrame.left + ((longitude + 180) / 360) * mapFrame.width),
    mapNumber(mapFrame.top + ((90 - latitude) / 180) * mapFrame.height),
  ];
}

function smoothGeoRing(points: GeoPoint[]) {
  const projected = points.map(projectGeo);
  const commands = [`M${projected[0][0]} ${projected[0][1]}`];

  for (let index = 0; index < projected.length; index += 1) {
    const previous = projected[(index - 1 + projected.length) % projected.length];
    const current = projected[index];
    const next = projected[(index + 1) % projected.length];
    const afterNext = projected[(index + 2) % projected.length];
    const controlA = [mapNumber(current[0] + (next[0] - previous[0]) / 6), mapNumber(current[1] + (next[1] - previous[1]) / 6)];
    const controlB = [mapNumber(next[0] - (afterNext[0] - current[0]) / 6), mapNumber(next[1] - (afterNext[1] - current[1]) / 6)];

    commands.push(`C${controlA[0]} ${controlA[1]} ${controlB[0]} ${controlB[1]} ${next[0]} ${next[1]}`);
  }

  return `${commands.join(" ")}Z`;
}

function linearGeoRing(points: GeoPoint[]) {
  const projected = points.map(projectGeo);
  const [startX, startY] = projected[0];
  const commands = [`M${startX} ${startY}`];

  for (const [x, y] of projected.slice(1)) {
    commands.push(`L${x} ${y}`);
  }

  return `${commands.join(" ")}Z`;
}

function geoMap(rings: GeoPoint[][], label: GeoPoint, marker: GeoPoint, lineStyle: "smooth" | "linear" = "smooth") {
  const [labelX, labelY] = projectGeo(label);
  const [markerX, markerY] = projectGeo(marker);
  const ringPath = lineStyle === "linear" ? linearGeoRing : smoothGeoRing;

  return {
    path: rings.map(ringPath).join(" "),
    labelX,
    labelY,
    markerX,
    markerY,
  };
}

export const familyGroups: FamilyGroup[] = [
  {
    id: "succulent-storage",
    title: "肉质储水核心",
    summary: "叶、茎或全株变成水库，是沙生植物最直观的形态入口。",
    families: [
      {
        slug: "cactaceae",
        family: "Cactaceae",
        common: "仙人掌科",
        trait: "刺座、肉质绿色茎、棱或瘤突",
        strategy: "茎储水 + CAM + 刺座防御",
        habitat: "美洲荒漠、半荒漠、安第斯干谷与部分热带森林。",
        tags: ["CAM", "茎储水", "刺座", "保护", "附生"],
        regions: ["索诺兰-奇瓦瓦荒漠", "墨西哥石灰岩灌丛", "南美干谷", "巴西海岸山地雨林", "美洲干旱灌丛"],
        genera: [
          g("Carnegiea", "巨柱仙人掌属", "树状巨柱，索诺兰荒漠地标。", ["索诺兰-奇瓦瓦荒漠"], ["Carnegiea gigantea"]),
          g("Opuntia", "团扇仙人掌属", "扁平节片、芒刺和可食浆果是识别入口。", ["墨西哥石灰岩灌丛", "美洲干旱灌丛"], ["Opuntia ficus-indica"]),
          g("Cylindropuntia", "圆柱团扇属", "圆柱节片和倒钩强刺，常靠脱落节段扩张。", ["索诺兰-奇瓦瓦荒漠", "美洲干旱灌丛"], ["Cylindropuntia bigelovii"]),
          g("Ferocactus", "强刺球属", "桶状或短柱状，中央刺常粗大弯曲。", ["索诺兰-奇瓦瓦荒漠"], ["Ferocactus wislizeni"]),
          g("Mammillaria", "乳突球属", "由乳突而非连续棱组成，常小型群生。", ["墨西哥石灰岩灌丛"], ["Mammillaria bocasana"]),
          g("Kroenleinia", "金琥属", "金琥现行归属；园艺中仍常见 Echinocactus 旧称。", ["墨西哥石灰岩灌丛"], ["Kroenleinia grusonii"], ["Echinocactus grusonii"]),
          g("Astrophytum", "星球属", "星形棱体、白色绒点和无刺型常用于解释仙人掌形态多样性。", ["墨西哥石灰岩灌丛"], ["Astrophytum myriostigma"]),
          g("Gymnocalycium", "裸萼球属", "南美球状仙人掌，碧岩玉等园艺名常需核对到具体种/亚种。", ["南美干谷"], ["Gymnocalycium monvillei"], ["Gymnocalycium hybopleurum"]),
          g("Ariocarpus", "岩牡丹属", "贴地拟态和粗大萝卜根，许多种保护等级高。", ["墨西哥石灰岩灌丛"], ["Ariocarpus fissuratus"]),
          g("Lophophora", "乌羽玉属", "低矮无刺纽扣状茎，法律、保护和民族植物学语境都需要谨慎说明。", ["墨西哥石灰岩灌丛", "美洲干旱灌丛"], ["Lophophora williamsii"]),
          g("Selenicereus", "蛇鞭柱属", "攀援或下垂茎，包含火龙果类群和夜开大花种。", ["巴西海岸山地雨林", "美洲干旱灌丛"], ["Selenicereus undatus"], ["Hylocereus"]),
          g("Schlumbergera", "蟹爪兰属", "森林附生仙人掌，扁平链状茎节，花从节端开放。", ["巴西海岸山地雨林"], ["Schlumbergera truncata"]),
          g("Rhipsalis", "丝苇属", "细长附生枝和白色浆果，打破“仙人掌都住沙漠”的刻板印象。", ["巴西海岸山地雨林"], ["Rhipsalis baccifera"]),
        ],
        taxonomyNote: "金琥按 POWO 当前接受名写作 Kroenleinia grusonii，园艺旧名 Echinocactus grusonii 作为异名保留。",
      },
      {
        slug: "aizoaceae",
        family: "Aizoaceae",
        common: "番杏科",
        trait: "对生肉质叶、叶窗、拟态体色",
        strategy: "埋入式叶体 + 叶窗透光 + 雨季快生长",
        habitat: "南非石英砾地、雾润海岸与干旱台地。",
        tags: ["叶储水", "拟态", "冬雨型"],
        regions: ["南非石英砾地", "纳马夸兰冬雨区", "纳米布雾润海岸"],
        genera: [
          g("Lithops", "生石花属", "两片叶高度肉质化，常拟态成砾石。", ["南非石英砾地"], ["Lithops aucampiae"]),
          g("Conophytum", "肉锥花属", "小型对生叶体，许多种有季节性纸质旧皮。", ["纳马夸兰冬雨区"]),
          g("Fenestraria", "棒叶花属", "叶端透明叶窗把光引入埋生叶体。", ["纳米布雾润海岸"]),
          g("Drosanthemum", "露草属", "表皮闪光细胞和雨季花毯是识别线索。", ["纳马夸兰冬雨区"]),
        ],
      },
      {
        slug: "asphodelaceae",
        family: "Asphodelaceae",
        common: "阿福花科",
        trait: "莲座状肉质叶、叶窗或叶面斑纹",
        strategy: "叶储水 + 表皮遮光 + 干季休眠",
        habitat: "非洲岩坡、灌丛间隙与半阴砾地。",
        tags: ["叶储水", "CAM", "半阴"],
        regions: ["南非开普-卡鲁", "东非岩坡", "半阴灌丛砾地"],
        genera: [
          g("Aloe", "芦荟属", "莲座叶多肉，花序高举，干旱坡地常见。", ["东非岩坡", "南非开普-卡鲁"]),
          g("Haworthia", "十二卷属", "小型莲座，叶窗和白色斑纹适合半阴岩缝。", ["半阴灌丛砾地"]),
          g("Gasteria", "鲨鱼掌属", "叶片厚硬，幼株常两列排列。", ["半阴灌丛砾地"]),
          g("Astroloba", "星塔属", "硬叶叠生成柱状或塔状。", ["南非开普-卡鲁"]),
        ],
      },
      {
        slug: "crassulaceae",
        family: "Crassulaceae",
        common: "景天科",
        trait: "肥厚叶片、紧凑莲座或小灌木",
        strategy: "CAM 高发 + 叶片储水 + 节律性落叶",
        habitat: "岩缝、坡面薄土、季节性干旱草灌地。",
        tags: ["CAM", "叶储水", "岩生"],
        regions: ["卡鲁岩坡", "马达加斯加干林", "北半球岩缝旱地"],
        genera: [
          g("Crassula", "青锁龙属", "形态跨度大，许多小型种适应薄土岩缝。", ["卡鲁岩坡"]),
          g("Kalanchoe", "伽蓝菜属", "肉质叶、落叶节律和不定芽常见。", ["马达加斯加干林"]),
          g("Sedum", "景天属", "北半球岩缝和屋顶浅土中的低矮多肉。", ["北半球岩缝旱地"]),
          g("Dudleya", "仙女杯属", "粉霜莲座，常见于北美海岸和岩壁。", ["北半球岩缝旱地"]),
        ],
      },
      {
        slug: "portulacaceae",
        family: "Portulacaceae",
        common: "马齿苋科",
        trait: "肉质叶或肉质枝、低矮匍匐生长",
        strategy: "快速开花结籽 + 肉质组织缓冲旱期",
        habitat: "沙质扰动地、干热路缘、岩面浅土。",
        tags: ["短生", "叶储水", "扰动地"],
        regions: ["沙质扰动地", "干热路缘", "海岸沙地"],
        genera: [
          g("Portulaca", "马齿苋属", "该科现行处理下核心接受属；快速铺展并在热天开花。", ["沙质扰动地", "干热路缘", "海岸沙地"], ["Portulaca oleracea"]),
        ],
        taxonomyNote: "按当前科级处理，Portulacaceae 不再用来容纳许多旧广义马齿苋类群。",
      },
      {
        slug: "anacampserotaceae",
        family: "Anacampserotaceae",
        common: "回欢草科",
        trait: "小型肉质叶、纸质鳞片或白毛保护",
        strategy: "贴地微型化 + 鳞片反光 + 短雨季生长",
        habitat: "南部非洲砾漠、石缝与砂砾坡。",
        tags: ["微型", "叶储水", "反光"],
        regions: ["南部非洲石英砾地", "美洲半干旱坡地", "澳洲内陆沙地"],
        genera: [
          g("Anacampseros", "回欢草属", "小型肉质叶，常有毛或纸质结构遮光。", ["南部非洲石英砾地"]),
          g("Avonia", "纸鳞花属", "鳞片包裹细小枝叶，形成白色反光外观。", ["南部非洲石英砾地"]),
          g("Grahamia", "格拉汉姆草属", "美洲半干旱地的小型肉质草本。", ["美洲半干旱坡地"]),
        ],
      },
    ],
  },
  {
    id: "convergent-stems",
    title: "茎干、块根与趋同多肉",
    summary: "外形像仙人掌的植物未必是仙人掌，刺、乳汁、块根和枝条来源需要分开看。",
    families: [
      {
        slug: "euphorbiaceae",
        family: "Euphorbiaceae",
        common: "大戟科",
        trait: "柱状或灌木状肉质茎、白色乳汁",
        strategy: "茎肉质 + 乳汁防御 + 刺或托叶刺",
        habitat: "非洲干旱灌丛、马达加斯加刺林、石灰岩坡。",
        tags: ["趋同", "茎储水", "乳汁"],
        regions: ["非洲干旱灌丛", "马达加斯加刺林", "美洲干旱灌丛"],
        genera: [
          g("Euphorbia", "大戟属", "柱状多肉大戟常像仙人掌，但没有刺座。", ["非洲干旱灌丛", "马达加斯加刺林"]),
          g("Jatropha", "麻风树属", "部分种膨大茎基或瓶状树干。", ["美洲干旱灌丛", "非洲干旱灌丛"]),
          g("Croton", "巴豆属", "旱地灌木中常有芳香、毛被或蜡质叶。", ["美洲干旱灌丛"]),
          g("Cnidoscolus", "刺麻属", "刺毛和耐旱灌木形态明显。", ["美洲干旱灌丛"]),
        ],
      },
      {
        slug: "apocynaceae",
        family: "Apocynaceae",
        common: "夹竹桃科",
        trait: "膨大茎基、乳汁、星形花或刺干",
        strategy: "块茎/茎基储水 + 落叶避旱 + 昆虫传粉",
        habitat: "非洲和阿拉伯半岛干旱灌丛、岩质坡地。",
        tags: ["块根", "乳汁", "趋同"],
        regions: ["东非-阿拉伯旱灌丛", "马达加斯加干林", "南部非洲石坡"],
        genera: [
          g("Adenium", "沙漠玫瑰属", "瓶状茎基储水，旱季常落叶。", ["东非-阿拉伯旱灌丛"]),
          g("Pachypodium", "棒槌树属", "刺干与肉质树干在马达加斯加干林很典型。", ["马达加斯加干林"]),
          g("Stapelia", "犀角属", "无叶肉质茎和腐肉花型传粉策略。", ["南部非洲石坡"]),
          g("Hoodia", "丽杯角属", "柱状肉质茎，干旱地低矮生长。", ["南部非洲石坡"]),
        ],
        taxonomyNote: "旧萝藦科 Asclepiadaceae 在这里按广义夹竹桃科处理。",
      },
      {
        slug: "asparagaceae",
        family: "Asparagaceae",
        common: "天门冬科",
        trait: "硬质莲座叶、叶尖刺、纤维发达",
        strategy: "叶片硬化 + CAM + 深根或广根",
        habitat: "北美荒漠、墨西哥高原、干旱山坡。",
        tags: ["CAM", "硬叶", "莲座"],
        regions: ["索诺兰-奇瓦瓦荒漠", "墨西哥高原", "北美干旱山坡"],
        genera: [
          g("Agave", "龙舌兰属", "硬质莲座叶和强纤维，是北美旱地代表。", ["墨西哥高原", "索诺兰-奇瓦瓦荒漠"]),
          g("Yucca", "丝兰属", "硬叶、花序高举，常与特定蛾类传粉关联。", ["北美干旱山坡"]),
          g("Dasylirion", "沙漠草树属", "狭长硬叶形成球状叶冠。", ["墨西哥高原"]),
          g("Hesperaloe", "赫斯珀芦荟属", "虽名似芦荟，实为天门冬科旱生莲座植物。", ["索诺兰-奇瓦瓦荒漠"]),
        ],
        taxonomyNote: "旧龙舌兰科 Agavaceae 在 APG 体系下并入广义天门冬科。",
      },
      {
        slug: "didiereaceae",
        family: "Didiereaceae",
        common: "龙树科",
        commonAliases: ["刺戟木科"],
        trait: "刺状短枝、旱生小叶、枝干储水",
        strategy: "刺林骨架 + 落叶节水 + 茎干储水",
        habitat: "马达加斯加西南部刺林与非洲干旱灌丛。",
        tags: ["刺林", "茎储水", "落叶"],
        regions: ["马达加斯加西南刺林", "南非干旱灌丛", "砂岩/石灰岩坡"],
        genera: [
          g("Didierea", "龙树属", "马达加斯加刺林骨架植物。", ["马达加斯加西南刺林"]),
          g("Alluaudia", "亚龙木属", "高柱状刺枝和小叶组合。", ["马达加斯加西南刺林"]),
          g("Alluaudiopsis", "拟亚龙木属", "刺林中较少见的近缘类群。", ["马达加斯加西南刺林"]),
          g("Portulacaria", "马齿苋树属", "南非干旱灌丛的肉质枝叶灌木。", ["南非干旱灌丛"]),
        ],
      },
      {
        slug: "fouquieriaceae",
        family: "Fouquieriaceae",
        common: "福桂花科",
        commonAliases: ["刺树科"],
        trait: "雨后迅速长叶、枝条多刺",
        strategy: "旱季无叶 + 雨后短期光合 + 木质茎储备",
        habitat: "索诺兰、奇瓦瓦荒漠与下加利福尼亚干坡。",
        tags: ["雨后展叶", "刺枝", "落叶"],
        regions: ["索诺兰-奇瓦瓦荒漠", "下加利福尼亚", "墨西哥干旱山坡"],
        genera: [
          g("Fouquieria", "福桂花属", "雨后短暂展叶，枝刺和红花让 ocotillo 极易识别。", ["索诺兰-奇瓦瓦荒漠", "下加利福尼亚", "墨西哥干旱山坡"], ["Fouquieria splendens"], ["Idria"]),
        ],
        taxonomyNote: "Fouquieriaceae 为小科，现行核心接受属以 Fouquieria 为准，Idria 常作异名处理。",
      },
      {
        slug: "vitaceae",
        family: "Vitaceae",
        common: "葡萄科",
        trait: "藤本或块茎状多肉茎、卷须",
        strategy: "块茎储水 + 雨季展叶攀援",
        habitat: "非洲干旱林缘、岩坡和季节性草灌地。",
        tags: ["块根", "攀援", "雨季生长"],
        regions: ["东非干旱林缘", "马达加斯加季节性干林", "岩坡稀树草地"],
        genera: [
          g("Cyphostemma", "葡萄瓮属", "膨大茎干或块茎，雨季展叶。", ["东非干旱林缘"]),
          g("Cissus", "白粉藤属", "部分旱生种有肉质茎或块根。", ["岩坡稀树草地"]),
          g("Ampelocissus", "蛇葡萄藤属", "干旱林缘中有季节性攀援策略。", ["马达加斯加季节性干林"]),
        ],
      },
      {
        slug: "passifloraceae",
        family: "Passifloraceae",
        common: "西番莲科",
        trait: "瓶状块茎、掌状叶或攀援枝、卷须",
        strategy: "块茎储水 + 旱季休眠 + 雨季快速攀援",
        habitat: "非洲和马达加斯加干旱灌丛、岩坡与稀树草地。",
        tags: ["块根", "攀援", "休眠"],
        regions: ["东非-马达加斯加旱灌丛", "干旱林缘", "稀树草地"],
        genera: [
          g("Adenia", "蒜头藤属", "瓶状块茎和攀援枝是园艺中最熟悉的旱生入口。", ["东非-马达加斯加旱灌丛"]),
          g("Passiflora", "西番莲属", "部分种进入季节性干林和干旱林缘。", ["干旱林缘"]),
          g("Turnera", "时钟花属", "干热开阔地中常见的短灌木或草本。", ["稀树草地"]),
        ],
      },
      {
        slug: "geraniaceae",
        family: "Geraniaceae",
        common: "牻牛儿苗科",
        trait: "芳香叶、木质或肉质枝、季节性落叶",
        strategy: "冬雨型生长 + 蜡质枝条 + 种子弹射",
        habitat: "南非冬雨区、纳马夸兰石坡与砾地。",
        tags: ["冬雨型", "块根", "芳香"],
        regions: ["纳马夸兰冬雨区", "卡鲁石坡", "地中海干旱灌丛"],
        genera: [
          g("Pelargonium", "天竺葵属", "许多块根或香叶种适应冬雨干夏节律。", ["纳马夸兰冬雨区"]),
          g("Monsonia", "牻牛儿苗属", "含旧 Sarcocaulon 木质枝多肉类群。", ["卡鲁石坡"], ["Monsonia multifida"], ["Sarcocaulon"]),
          g("Erodium", "芹叶牻牛儿苗属", "种子具螺旋芒，可借干湿变化钻入土表。", ["地中海干旱灌丛"]),
        ],
      },
      {
        slug: "cucurbitaceae",
        family: "Cucurbitaceae",
        common: "葫芦科",
        trait: "块根或瓶状树干、卷须藤蔓",
        strategy: "地下或茎干储水 + 雨季快速铺展",
        habitat: "干旱灌丛、岛屿干林、季节性沙土。",
        tags: ["块根", "攀援", "雨季生长"],
        regions: ["北美荒漠灌丛", "非洲干旱灌丛", "索科特拉岛干林"],
        genera: [
          g("Ibervillea", "荒漠葫芦属", "北美荒漠中的块根藤本。", ["北美荒漠灌丛"]),
          g("Kedrostis", "块根葫芦属", "非洲干旱灌丛的块根和细藤。", ["非洲干旱灌丛"]),
          g("Dendrosicyos", "树黄瓜属", "索科特拉瓶状树干的岛屿特化。", ["索科特拉岛干林"]),
          g("Citrullus", "西瓜属", "干旱地草本，果实和藤蔓快速利用雨季。", ["非洲干旱灌丛"]),
        ],
      },
      {
        slug: "dioscoreaceae",
        family: "Dioscoreaceae",
        common: "薯蓣科",
        trait: "木质龟甲状块茎、季节性藤蔓",
        strategy: "块茎长期储水储养 + 休眠避旱",
        habitat: "南部非洲干旱坡地、岩缝和灌丛边缘。",
        tags: ["块根", "休眠", "攀援"],
        regions: ["南部非洲干旱坡地", "墨西哥季节性干林", "岩缝灌丛边缘"],
        genera: [
          g("Dioscorea", "薯蓣属", "龟甲龙等用木质块茎越过旱季。", ["南部非洲干旱坡地", "墨西哥季节性干林", "岩缝灌丛边缘"], ["Dioscorea elephantipes"]),
        ],
      },
      {
        slug: "burseraceae",
        family: "Burseraceae",
        common: "橄榄科",
        trait: "膨大树干、芳香树脂、剥落树皮",
        strategy: "树脂防御 + 落叶避旱 + 树干储备",
        habitat: "东非、阿拉伯半岛与美洲干旱林。",
        tags: ["树脂", "落叶", "干林"],
        regions: ["东非-阿拉伯干旱林", "索马里-索科特拉", "美洲季节性干林"],
        genera: [
          g("Commiphora", "没药属", "树脂和膨大树干适应干旱林。", ["东非-阿拉伯干旱林"]),
          g("Boswellia", "乳香属", "岩坡与干旱林中的芳香树脂树。", ["索马里-索科特拉"]),
          g("Bursera", "裂榄属", "美洲季节性干林中剥落树皮醒目。", ["美洲季节性干林"]),
        ],
      },
      {
        slug: "welwitschiaceae",
        family: "Welwitschiaceae",
        common: "百岁兰科",
        trait: "终生两片带状叶、木质短茎、雌雄异株",
        strategy: "雾水利用 + 深根取水 + 极端长寿缓慢更新",
        habitat: "纳米布沙漠雾漠带和砾质干旱平原。",
        tags: ["裸子植物", "雾水", "长寿"],
        regions: ["纳米布雾漠", "安哥拉-纳米比亚砾原"],
        genera: [
          g("Welwitschia", "百岁兰属", "唯一现生属，终生两片叶不断撕裂伸长。", ["纳米布雾漠", "安哥拉-纳米比亚砾原"], ["Welwitschia mirabilis"]),
        ],
        taxonomyNote: "百岁兰科是裸子植物，不属于 APG 被子植物系统；本站作为极端旱生植物例外收录。",
      },
    ],
  },
  {
    id: "halophyte-shrubs",
    title: "盐生沙地与荒漠灌木",
    summary: "盐分、风蚀和强光会筛选出能排盐、耐盐或深根固沙的灌木群落。",
    families: [
      {
        slug: "amaranthaceae",
        family: "Amaranthaceae",
        common: "苋科",
        trait: "盐囊、灰白叶、肉质小枝或无叶枝",
        strategy: "耐盐/排盐 + C4 或 CAM 倾向 + 深根固沙",
        habitat: "盐碱沙地、荒漠边缘、干旱河床和戈壁。",
        tags: ["盐生", "固沙", "C4"],
        regions: ["中亚盐碱沙地", "中国西北戈壁", "盐湖/干河床"],
        genera: [
          g("Atriplex", "滨藜属", "盐囊和灰白叶面适应盐碱地。", ["盐湖/干河床"]),
          g("Haloxylon", "梭梭属", "无叶同化枝和深根固沙。", ["中亚盐碱沙地", "中国西北戈壁"], ["Haloxylon ammodendron"]),
          g("Suaeda", "碱蓬属", "肉质小枝和耐盐草本/灌木形态。", ["盐湖/干河床"]),
          g("Salsola", "猪毛菜属", "荒漠和盐碱地一年生或灌木。", ["中亚盐碱沙地"]),
        ],
        taxonomyNote: "旧藜科 Chenopodiaceae 在这里按广义苋科处理。",
      },
      {
        slug: "zygophyllaceae",
        family: "Zygophyllaceae",
        common: "蒺藜科",
        trait: "对生小叶、树脂或蜡质表面",
        strategy: "树脂抗旱 + 小叶减蒸腾 + 深根利用稀水",
        habitat: "美洲荒漠灌丛、非洲和中亚干旱地。",
        tags: ["树脂", "深根", "旱灌丛"],
        regions: ["美洲荒漠灌丛", "撒哈拉-阿拉伯旱地", "中亚干旱地"],
        genera: [
          g("Larrea", "油脂木属", "美洲荒漠灌丛的树脂小叶灌木。", ["美洲荒漠灌丛"]),
          g("Zygophyllum", "蒺藜木属", "肉质对生小叶，常见于干旱盐碱地。", ["撒哈拉-阿拉伯旱地"]),
          g("Tetraena", "四合木属", "中亚荒漠灌木代表。", ["中亚干旱地"]),
          g("Tribulus", "蒺藜属", "贴地草本，刺果适应开阔旱地传播。", ["撒哈拉-阿拉伯旱地"]),
        ],
      },
      {
        slug: "nitrariaceae",
        family: "Nitrariaceae",
        common: "硝石木科",
        trait: "刺状枝、肉质叶或耐盐灌木形态",
        strategy: "耐盐 + 固沙 + 果实吸引动物传播",
        habitat: "中亚和中国西北盐碱沙地、绿洲边缘。",
        tags: ["盐生", "固沙", "灌木"],
        regions: ["中亚盐碱沙地", "中国西北绿洲边缘", "荒漠湖盆"],
        genera: [
          g("Nitraria", "白刺属", "耐盐灌木，肉质果实可被动物传播。", ["中亚盐碱沙地", "中国西北绿洲边缘"]),
          g("Peganum", "骆驼蓬属", "干旱盐碱地草本，常见于荒漠边缘。", ["荒漠湖盆"]),
          g("Tetradiclis", "四合木草属", "盐碱湖盆中的小型草本。", ["荒漠湖盆"]),
        ],
      },
      {
        slug: "tamaricaceae",
        family: "Tamaricaceae",
        common: "柽柳科",
        trait: "鳞片状小叶、盐腺、细枝成束",
        strategy: "排盐 + 深根取水 + 抗风沙埋压",
        habitat: "干旱河岸、盐湖边缘、沙漠地下水浅埋区。",
        tags: ["盐生", "排盐", "深根"],
        regions: ["干旱河岸", "盐湖边缘", "地下水浅埋沙地"],
        genera: [
          g("Tamarix", "柽柳属", "盐腺与细枝构成干旱河岸灌丛。", ["干旱河岸", "盐湖边缘"]),
          g("Reaumuria", "红砂属", "荒漠盐生小灌木，叶小而耐旱。", ["盐湖边缘"]),
          g("Myricaria", "水柏枝属", "干旱河谷和砾质河岸灌木。", ["干旱河岸"]),
        ],
      },
      {
        slug: "plumbaginaceae",
        family: "Plumbaginaceae",
        common: "白花丹科",
        trait: "盐腺、硬垫状灌丛或纸质花萼",
        strategy: "排盐 + 垫状低矮抗风 + 长花期传粉",
        habitat: "盐沼边缘、海岸沙地、高寒干旱砾地。",
        tags: ["盐生", "垫状", "排盐"],
        regions: ["海岸盐沼沙地", "中亚高寒砾地", "地中海石灰岩坡"],
        genera: [
          g("Limonium", "补血草属", "盐生花序和纸质花萼明显。", ["海岸盐沼沙地"]),
          g("Acantholimon", "刺矶松属", "高寒干旱砾地的刺垫状灌丛。", ["中亚高寒砾地"]),
          g("Plumbago", "白花丹属", "干热地区灌木或藤状灌木。", ["地中海石灰岩坡"]),
        ],
      },
      {
        slug: "frankeniaceae",
        family: "Frankeniaceae",
        common: "瓣鳞花科",
        trait: "小叶内卷、盐生低灌木",
        strategy: "耐盐 + 叶片卷曲减蒸腾 + 贴地抗风",
        habitat: "盐沼、盐碱沙地和干旱海岸。",
        tags: ["盐生", "低灌木", "卷叶"],
        regions: ["盐沼", "干旱海岸", "盐碱沙地"],
        genera: [
          g("Frankenia", "瓣鳞花属", "该科核心属，小叶内卷，贴地耐盐。", ["盐沼", "干旱海岸", "盐碱沙地"]),
        ],
      },
      {
        slug: "polygonaceae",
        family: "Polygonaceae",
        common: "蓼科",
        trait: "无叶或小叶灌木、膜质托叶鞘",
        strategy: "枝条光合 + 风媒/虫媒双策略 + 固沙",
        habitat: "沙丘、砾漠、干旱山前冲积扇。",
        tags: ["固沙", "同化枝", "沙丘"],
        regions: ["流动/半固定沙丘", "北美砂砾坡", "中亚山前冲积扇"],
        genera: [
          g("Calligonum", "沙拐枣属", "无叶同化枝，沙丘固沙代表。", ["流动/半固定沙丘"]),
          g("Eriogonum", "荞麦花属", "北美干旱坡地的低灌木或草本。", ["北美砂砾坡"]),
          g("Atraphaxis", "霸王属", "中亚山前干旱灌木。", ["中亚山前冲积扇"]),
          g("Rumex", "酸模属", "部分种进入干旱扰动地和沙地。", ["北美砂砾坡"]),
        ],
      },
      {
        slug: "fabaceae",
        family: "Fabaceae",
        common: "豆科",
        trait: "深根、复叶、荚果和根瘤共生",
        strategy: "固氮 + 深根取水 + 枝刺防食",
        habitat: "荒漠灌丛、沙地草原、干旱河谷。",
        tags: ["固氮", "深根", "固沙"],
        regions: ["荒漠灌丛", "沙地草原", "干旱河谷"],
        genera: [
          g("Prosopis", "牧豆树属", "深根木本，常形成旱地灌丛骨架。", ["荒漠灌丛"]),
          g("Caragana", "锦鸡儿属", "中亚和中国北方沙地灌木。", ["沙地草原"]),
          g("Astragalus", "黄芪属", "垫状或刺灌木适应干旱高地。", ["干旱河谷"]),
          g("Vachellia", "金合欢属", "刺灌木或乔木，稀树草地和干旱河谷常见。", ["干旱河谷"]),
        ],
      },
    ],
  },
  {
    id: "dune-pioneers",
    title: "沙丘先锋草本与季节性短命植物",
    summary: "这些科未必都是多肉，却常决定沙地能否被固定、更新和重新开花。",
    families: [
      {
        slug: "poaceae",
        family: "Poaceae",
        common: "禾本科",
        trait: "狭长叶、卷叶、须根网和风媒花",
        strategy: "固沙根网 + 卷叶减蒸腾 + 快速抽穗",
        habitat: "流动沙丘、半固定沙丘、干旱草原。",
        tags: ["固沙", "草本", "风媒"],
        regions: ["流动沙丘", "半固定沙丘", "干旱草原/海岸沙丘"],
        genera: [
          g("Stipagrostis", "针茅草属", "撒哈拉和纳米布等干旱沙地禾草。", ["流动沙丘"]),
          g("Aristida", "三芒草属", "干旱草原和沙地先锋草。", ["半固定沙丘"]),
          g("Ammophila", "滨草属", "海岸沙丘固沙代表。", ["干旱草原/海岸沙丘"]),
          g("Cenchrus", "蒺藜草属", "刺状小穗，干旱草地和扰动地常见。", ["干旱草原/海岸沙丘"]),
        ],
      },
      {
        slug: "asteraceae",
        family: "Asteraceae",
        common: "菊科",
        trait: "头状花序、灰白毛被或芳香树脂",
        strategy: "毛被反光 + 芳香防御 + 风传播瘦果",
        habitat: "荒漠灌丛、石坡、沙地草原和干旱路缘。",
        tags: ["毛被", "风传播", "短生"],
        regions: ["荒漠灌丛", "石坡", "沙地草原"],
        genera: [
          g("Artemisia", "蒿属", "芳香小叶和灰白毛被适应干旱草原。", ["沙地草原"]),
          g("Encelia", "脆灌木属", "北美荒漠中灰白叶和黄花醒目。", ["荒漠灌丛"]),
          g("Kleinia", "青锁菊属", "部分种肉质茎叶，近似多肉灌木。", ["石坡"]),
          g("Senecio", "千里光属", "旱地草本、灌木和多肉型并存。", ["石坡"]),
        ],
      },
      {
        slug: "brassicaceae",
        family: "Brassicaceae",
        common: "十字花科",
        trait: "十字形花、角果、短命草本",
        strategy: "雨后快速生命周期 + 种子长期休眠",
        habitat: "荒漠冲沟、沙质扰动地和季节性洼地。",
        tags: ["短生", "种子库", "雨后开花"],
        regions: ["撒哈拉-阿拉伯雨后平地", "沙质扰动地", "季节性洼地"],
        genera: [
          g("Anastatica", "复活草属", "干后卷缩，雨后展开传播种子。", ["撒哈拉-阿拉伯雨后平地"]),
          g("Erysimum", "糖芥属", "干旱坡地短命草本或多年生草本。", ["沙质扰动地"]),
          g("Lepidium", "独行菜属", "扰动沙地和盐碱边缘常见。", ["沙质扰动地"]),
          g("Schouwia", "荒漠十字花属", "雨后平地快速开花结籽。", ["季节性洼地"]),
        ],
      },
      {
        slug: "plantaginaceae",
        family: "Plantaginaceae",
        common: "车前科",
        trait: "贴地叶丛或短命草本、蒴果",
        strategy: "低矮避风 + 黏液种皮吸水 + 快速结籽",
        habitat: "沙地草原、盐碱地边缘、干旱开阔地。",
        tags: ["短生", "种子吸水", "低矮"],
        regions: ["沙地草原", "盐碱地边缘", "北美/地中海干旱开阔地"],
        genera: [
          g("Plantago", "车前属", "黏液种皮吸水，贴地叶丛抗风。", ["沙地草原", "盐碱地边缘"]),
          g("Linaria", "柳穿鱼属", "干旱开阔地小型草本。", ["北美/地中海干旱开阔地"]),
          g("Penstemon", "钓钟柳属", "北美干旱坡地开花草本。", ["北美/地中海干旱开阔地"]),
          g("Antirrhinum", "金鱼草属", "地中海干旱岩坡和扰动地常见。", ["北美/地中海干旱开阔地"]),
        ],
      },
      {
        slug: "boraginaceae",
        family: "Boraginaceae",
        common: "紫草科",
        trait: "糙毛叶、蝎尾状花序、小坚果",
        strategy: "毛被降温 + 短雨季开花 + 种子库等待",
        habitat: "北美荒漠、干旱河床、砂砾坡。",
        tags: ["毛被", "短生", "种子库"],
        regions: ["北美荒漠", "南美海岸干地", "干旱河床砂砾坡"],
        genera: [
          g("Cryptantha", "隐花草属", "北美荒漠小型糙毛短命草本。", ["北美荒漠"]),
          g("Heliotropium", "天芥菜属", "干热地蝎尾状花序明显。", ["南美海岸干地"]),
          g("Tiquilia", "沙紫草属", "北美干旱沙砾地低矮灌草。", ["干旱河床砂砾坡"]),
          g("Amsinckia", "弯果草属", "雨后短期草本层常见。", ["北美荒漠"]),
        ],
      },
      {
        slug: "solanaceae",
        family: "Solanaceae",
        common: "茄科",
        trait: "浆果或蒴果、灌木或短命草本",
        strategy: "深根灌木 + 动物传播果实 + 叶片缩小",
        habitat: "荒漠灌丛、海岸雾漠、盐碱沙地。",
        tags: ["浆果", "深根", "雾漠"],
        regions: ["南美海岸雾漠", "美洲荒漠灌丛", "盐碱沙地"],
        genera: [
          g("Lycium", "枸杞属", "刺灌木和肉质浆果适应荒漠灌丛。", ["美洲荒漠灌丛", "盐碱沙地"]),
          g("Nolana", "智利铃属", "南美海岸雾漠的低矮开花草本。", ["南美海岸雾漠"]),
          g("Solanum", "茄属", "部分刺灌木和草本进入旱地。", ["美洲荒漠灌丛"]),
          g("Nicotiana", "烟草属", "雨后短命草本和干旱地多年生种并存。", ["南美海岸雾漠"]),
        ],
      },
      {
        slug: "convolvulaceae",
        family: "Convolvulaceae",
        common: "旋花科",
        trait: "漏斗形花、匍匐或缠绕生长",
        strategy: "匍匐遮沙 + 块根储备 + 盐地耐受",
        habitat: "沙丘脚、盐碱滩、雨后短期草本层。",
        tags: ["匍匐", "块根", "盐生"],
        regions: ["沙丘脚", "盐碱滩", "雨后短期草本层"],
        genera: [
          g("Cressa", "盐旋花属", "盐碱滩上的低矮耐盐草本。", ["盐碱滩"]),
          g("Ipomoea", "番薯属", "块根或匍匐藤本快速利用雨季。", ["沙丘脚"]),
          g("Convolvulus", "旋花属", "干旱开阔地匍匐或小灌木。", ["雨后短期草本层"]),
          g("Evolvulus", "土丁桂属", "低矮蓝花草本，耐热开阔地常见。", ["沙丘脚"]),
        ],
      },
      {
        slug: "nyctaginaceae",
        family: "Nyctaginaceae",
        common: "紫茉莉科",
        trait: "贴地或匍匐草本、夜开或晨开花",
        strategy: "低矮避风 + 快速铺展 + 黏果传播",
        habitat: "北美沙地、干旱路缘、海岸沙丘。",
        tags: ["匍匐", "短生", "夜开花"],
        regions: ["北美沙地", "海岸沙丘", "干旱扰动地"],
        genera: [
          g("Allionia", "翼果紫茉莉属", "贴地开花，适合干旱沙地。", ["北美沙地"]),
          g("Boerhavia", "黄细心属", "匍匐铺展，黏果传播。", ["干旱扰动地"]),
          g("Abronia", "沙地紫茉莉属", "海岸和内陆沙地芳香花序。", ["海岸沙丘"]),
          g("Mirabilis", "紫茉莉属", "夜开花，部分种有块根。", ["干旱扰动地"]),
        ],
      },
      {
        slug: "loasaceae",
        family: "Loasaceae",
        common: "刺莲花科",
        trait: "刺毛或钩毛、星状花、干旱草本",
        strategy: "刺毛防食 + 强光开花 + 种子耐旱",
        habitat: "美洲荒漠坡地、砂砾地和干旱峡谷。",
        tags: ["刺毛", "短生", "美洲旱地"],
        regions: ["美洲荒漠坡地", "砂砾冲沟", "干旱峡谷"],
        genera: [
          g("Mentzelia", "刺莲花属", "星状亮花和钩毛叶片明显。", ["美洲荒漠坡地"]),
          g("Eucnide", "岩刺莲属", "干旱峡谷岩壁上的灌草。", ["干旱峡谷"]),
          g("Petalonyx", "瓣爪花属", "砂砾冲沟和沙地小灌木。", ["砂砾冲沟"]),
        ],
      },
    ],
  },
];

export const atlasRegions: AtlasRegion[] = [
  {
    id: "north-america",
    title: "北美荒漠与山麓",
    subtitle: "Sonoran, Mojave, Chihuahuan edges",
    summary: "巨柱、桶状仙人掌、龙舌兰和雨后短命草本共同组成典型北美荒漠剖面。",
    climate: "强光、低降水、昼夜温差大，夏雨和冬雨边界明显。",
    substrate: "砾质冲积扇、干旱山麓、沙砾坡与荒漠灌丛。",
    signature: "柱状茎储水、硬叶莲座、树脂灌木和雨后短命草本。",
    microhabitats: ["索诺兰-奇瓦瓦荒漠", "北美荒漠灌丛", "北美砂砾坡", "美洲荒漠坡地"],
    familySlugs: ["cactaceae", "asparagaceae", "fouquieriaceae", "zygophyllaceae", "boraginaceae", "loasaceae", "cucurbitaceae"],
    speciesIds: ["carnegiea-gigantea", "cylindropuntia-bigelovii", "ferocactus-wislizeni"],
    map: geoMap(ecoregionRings.northAmerica, [-115, 38], [-112, 34], "linear"),
  },
  {
    id: "mexico-central-america",
    title: "墨西哥与中美干灌丛",
    subtitle: "Limestone scrub, high plateaus, dry forest",
    summary: "石灰岩、干灌丛和栽培传播让仙人掌科在这里形成最密集的下钻路径。",
    climate: "干季长、局部夏雨，山地和高原形成明显微气候。",
    substrate: "石灰岩坡、薄土灌丛、干林边缘与农业化旱地。",
    signature: "球状仙人掌、活岩拟态、团扇节片和块茎休眠。",
    microhabitats: ["墨西哥石灰岩灌丛", "墨西哥高原", "美洲干旱灌丛", "墨西哥季节性干林"],
    familySlugs: ["cactaceae", "asparagaceae", "fouquieriaceae", "dioscoreaceae", "euphorbiaceae"],
    speciesIds: [
      "opuntia-ficus-indica",
      "kroenleinia-grusonii",
      "astrophytum-myriostigma",
      "mammillaria-bocasana",
      "ariocarpus-fissuratus",
      "lophophora-williamsii",
      "selenicereus-undatus",
    ],
    map: geoMap(ecoregionRings.mexicoCentralAmerica, [-99, 30], [-101, 20], "linear"),
  },
  {
    id: "south-america",
    title: "南美干谷与海岸雾漠",
    subtitle: "Andean valleys, fog deserts, coastal drylands",
    summary: "干谷球状仙人掌、海岸雾漠草本和岩坡灌丛展示了南美旱地的垂直差异。",
    climate: "海岸雾、山地雨影和季节性干旱共同作用。",
    substrate: "安第斯干谷、海岸砾地、石坡和干旱河床。",
    signature: "低姿态球体、雾水利用、糙毛短命草本。",
    microhabitats: ["南美干谷", "南美海岸雾漠", "南美海岸干地", "干旱河床砂砾坡"],
    familySlugs: ["cactaceae", "solanaceae", "boraginaceae", "asteraceae"],
    speciesIds: ["gymnocalycium-monvillei"],
    map: geoMap(ecoregionRings.southAmerica, [-67, -30], [-70, -24], "linear"),
  },
  {
    id: "southern-africa",
    title: "南部非洲冬雨区与卡鲁",
    subtitle: "Cape, Karoo, quartz fields, Namib fog belt",
    summary: "番杏科、阿福花科、景天科和百岁兰把叶窗、拟态、冬雨节律和雾水利用推到极致。",
    climate: "冬雨干夏、局地雾润和强烈季节性休眠。",
    substrate: "石英砾地、卡鲁岩坡、纳米布雾漠和半阴灌丛砾地。",
    signature: "叶窗、拟态体色、半埋叶体、雾水和纸质旧皮。",
    microhabitats: ["南非石英砾地", "纳马夸兰冬雨区", "纳米布雾润海岸", "卡鲁岩坡"],
    familySlugs: ["aizoaceae", "asphodelaceae", "crassulaceae", "anacampserotaceae", "geraniaceae", "welwitschiaceae", "apocynaceae"],
    speciesIds: [],
    map: geoMap(ecoregionRings.southernAfrica, [28, -35], [23, -29], "linear"),
  },
  {
    id: "east-africa-arabia",
    title: "东非、阿拉伯与撒哈拉旱地",
    subtitle: "Horn of Africa, Arabian slopes, Sahara-Arabian plains",
    summary: "大戟、沙漠玫瑰、没药和乳香类群显示了茎干储水、乳汁防御和树脂防御的趋同。",
    climate: "高温、干季漫长，局部山地和季风边缘提供短暂生长窗口。",
    substrate: "岩坡、干旱林、稀树草地和雨后平地。",
    signature: "膨大茎基、乳汁、树脂、落叶避旱和块茎储备。",
    microhabitats: ["东非-阿拉伯旱灌丛", "撒哈拉-阿拉伯旱地", "东非-阿拉伯干旱林", "岩坡稀树草地"],
    familySlugs: ["euphorbiaceae", "apocynaceae", "burseraceae", "cucurbitaceae", "zygophyllaceae", "brassicaceae", "vitaceae"],
    speciesIds: [],
    map: geoMap(ecoregionRings.eastAfricaArabia, [47, 18], [44, 14], "linear"),
  },
  {
    id: "madagascar-socotra",
    title: "马达加斯加与索科特拉岛屿干林",
    subtitle: "Spiny forest, dry forest, island endemism",
    summary: "岛屿干林把刺林骨架、瓶状树干和季节性藤本集中到很小的地理舞台上。",
    climate: "岛屿干季强烈，局部海风和地形让微生境变化很快。",
    substrate: "刺林、干林、石灰岩坡和季节性干林边缘。",
    signature: "刺状短枝、瓶状树干、块根藤本和岛屿特有性。",
    microhabitats: ["马达加斯加西南刺林", "马达加斯加干林", "马达加斯加季节性干林", "索科特拉岛干林"],
    familySlugs: ["didiereaceae", "euphorbiaceae", "apocynaceae", "crassulaceae", "burseraceae", "cucurbitaceae", "vitaceae"],
    speciesIds: ["rhipsalis-baccifera"],
    map: geoMap(ecoregionRings.madagascarSocotra, [61, -21], [47, -20], "linear"),
  },
  {
    id: "central-asia-china",
    title: "中亚与中国西北盐碱沙地",
    subtitle: "Gobi, basins, salt flats, desert rivers",
    summary: "盐生灌木、深根固沙植物和排盐结构决定了戈壁、湖盆和绿洲边缘的植物相。",
    climate: "大陆性干旱、强蒸发、盐碱化明显，风沙压力高。",
    substrate: "盐碱沙地、戈壁、干旱河岸、盐湖边缘和山前冲积扇。",
    signature: "排盐、耐盐、同化枝、深根固沙和动物传播果实。",
    microhabitats: ["中亚盐碱沙地", "中国西北戈壁", "中国西北绿洲边缘", "中亚山前冲积扇"],
    familySlugs: ["amaranthaceae", "nitrariaceae", "tamaricaceae", "plumbaginaceae", "polygonaceae", "fabaceae", "zygophyllaceae"],
    speciesIds: [],
    map: geoMap(ecoregionRings.centralAsiaChina, [103, 48], [88, 42], "linear"),
  },
  {
    id: "mediterranean-coasts",
    title: "地中海、海岸沙地与干热扰动地",
    subtitle: "Coastal dunes, Mediterranean slopes, disturbed sands",
    summary: "短命草本、海岸固沙植物和归化多肉让干热边缘地带成为传播与适应的交汇处。",
    climate: "夏季干热、冬雨或海风影响明显，扰动和归化过程活跃。",
    substrate: "海岸沙丘、盐沼边缘、干旱路缘、沙质扰动地和地中海石灰岩坡。",
    signature: "短生命周期、匍匐铺展、固沙根网、盐腺和黏液种皮。",
    microhabitats: ["海岸沙地", "海岸盐沼沙地", "干热路缘", "沙质扰动地", "地中海石灰岩坡"],
    familySlugs: ["poaceae", "portulacaceae", "frankeniaceae", "plantaginaceae", "brassicaceae", "nyctaginaceae", "convolvulaceae", "plumbaginaceae"],
    speciesIds: ["opuntia-ficus-indica"],
    map: geoMap(ecoregionRings.mediterraneanCoasts, [12, 47], [20, 38], "linear"),
  },
];

export const cactusForms = [
  {
    title: "柱状",
    examples: "Carnegiea / Cereus / Pachycereus",
    copy: "纵棱像可伸缩的水塔，雨后膨胀，旱季收缩。",
  },
  {
    title: "球状与桶状",
    examples: "Kroenleinia / Ferocactus / Mammillaria",
    copy: "用较小表面积包住更多水分，棱或乳突决定刺序。",
  },
  {
    title: "扁平节片",
    examples: "Opuntia / Cylindropuntia",
    copy: "每一片“掌”都是会储水、会光合的茎，常带芒刺。",
  },
  {
    title: "附生与森林型",
    examples: "Rhipsalis / Selenicereus / Schlumbergera",
    copy: "住在树干、岩壁或湿润森林里，提醒我们仙人掌不只属于烈日沙漠。",
  },
];

export const cactusLookalikes = [
  ["大戟科", "看乳汁和刺座", "大戟属常有白色乳汁，刺不从毛茸茸的刺座发生。"],
  ["番杏科", "看叶体和叶窗", "生石花类是肉质叶储水，没有刺座，常以拟态和叶窗适应干旱。"],
  ["阿福花科 / 天门冬科", "看叶缘和莲座", "芦荟、十二卷、龙舌兰多以叶储水，刺多在叶缘或叶尖。"],
] as const;

export const genusDetails: Record<string, GenusDetail> = {
  astrophytum: {
    summary: "星球属是墨西哥干旱石灰岩地区的小型仙人掌样板：植株几何感强，常有白色绒点，其中鸾凤玉展示了“无刺也属于仙人掌”的典型反例。",
    morphology: "植株多为球状到短柱状，棱数少而清楚，俯视常呈星形；表皮上的白色绒点来自微小毛被，可在强光下形成反射层。",
    habitat: "主要见于墨西哥东北部石灰岩坡地、薄土灌丛和半开阔岩缝，常与低矮灌木、禾草和其他球状仙人掌共享微生境。",
    ecology: "紧凑球体减少暴晒面积，棱体允许茎部随水分膨缩；白点和短绒毛帮助减弱辐射，并在旱季保护表皮。",
    cultivation: "栽培上要把“强光、通风、矿质介质、低湿度”放在一起看；长期潮湿比短期干旱更容易造成根颈腐烂。",
    taxonomy: "Astrophytum 来自“星形植物”的语义，属内常见园艺选育型，但图鉴样板先以原生形态和可稳定识别的 A. myriostigma 为主。",
    fieldMarks: [
      "棱体清晰，俯视轮廓常呈星形或多角星形。",
      "刺可减少到很弱甚至完全无刺，但刺座结构仍然存在。",
      "表皮白点不是斑纹贴图，而是具有遮光作用的绒毛状结构。",
      "黄色花从顶部刺座区域开放，能帮助确认它仍属于仙人掌科。",
    ],
    featuredSpeciesId: "astrophytum-myriostigma",
    drilldownNotes: [
      "地区页用它说明墨西哥石灰岩灌丛中“球状、无刺、白点反光”的形态策略。",
      "科页用它连接仙人掌科的刺座概念：没有明显刺，也不等于没有刺座。",
      "物种页继续落到鸾凤玉，验证属级识别线索如何变成单一种的现场特征。",
    ],
  },
};

export const glossary = [
  ["Areole 刺座", "仙人掌科特有的缩短枝结构，刺、绒毛、花和侧枝常从这里发生。"],
  ["Glochid 芒刺", "团扇仙人掌类常见的细小倒钩刺，易脱落并扎入皮肤。"],
  ["Rib 棱", "柱状或桶状仙人掌表面的纵向褶皱，可随含水量伸缩。"],
  ["Tubercle 乳突", "乳突球属等类群的突起结构，刺座常位于乳突附近。"],
  ["Cladode 节片", "团扇仙人掌的扁平茎段，外观像叶，实为光合茎。"],
  ["Inferior ovary 下位子房", "仙人掌花常见结构特征之一，花被与雄蕊位置看似在子房上方。"],
] as const;

export const cactusSpecies: CactusSpecies[] = [
  {
    id: "carnegiea-gigantea",
    zh: "巨柱仙人掌 / 萨瓜罗",
    scientific: "Carnegiea gigantea",
    genus: "Carnegiea",
    form: "柱状",
    range: "索诺兰荒漠，亚利桑那、加州与墨西哥北部。",
    identification: "树状巨柱，老株常分出手臂状侧枝，棱褶明显，白色夜开花近茎顶。",
    adaptation: "浅广根迅速接雨，茎棱随储水量伸缩，夜开花服务蝙蝠等传粉者。",
    caution: "IUCN 为无危，但在亚利桑那与墨西哥有地方保护；不要采挖野生株。",
    tags: ["索诺兰地标", "长寿", "蝙蝠传粉", "柱状"],
  },
  {
    id: "opuntia-ficus-indica",
    zh: "梨果仙人掌 / 食用仙人掌",
    scientific: "Opuntia ficus-indica",
    genus: "Opuntia",
    form: "扁平节片",
    range: "墨西哥原产，全球干热地区广泛栽培并多地归化。",
    identification: "扁平掌片、刺座具芒刺，红紫或黄色梨形浆果可食。",
    adaptation: "CAM、厚角质层和储水薄壁组织让掌片成为旱地作物。",
    caution: "部分地区有入侵风险；种植前应确认本地管理规则。",
    tags: ["掌片", "可食果", "旱地作物", "CAM"],
  },
  {
    id: "cylindropuntia-bigelovii",
    zh: "泰迪熊仙人掌",
    scientific: "Cylindropuntia bigelovii",
    genus: "Cylindropuntia",
    form: "圆柱节片",
    range: "美国西南与墨西哥西北部荒漠。",
    identification: "灌木状圆柱节，密集黄白刺显得毛绒，下部常为暗色主干。",
    adaptation: "关节易脱落并生根，形成无性繁殖群落。",
    caution: "倒钩刺极易扎入皮肤，展示时适合明确标注“不可触摸”。",
    tags: ["跳跃刺", "无性繁殖", "刺丛微栖地"],
  },
  {
    id: "ferocactus-wislizeni",
    zh: "鱼钩桶仙人掌",
    scientific: "Ferocactus wislizeni",
    genus: "Ferocactus",
    form: "桶状",
    range: "亚利桑那、索诺拉、新墨西哥南部与得州西部一带。",
    identification: "桶形多棱，中央刺宽扁且鱼钩状，花多在顶部成环开放。",
    adaptation: "桶状茎储水，强刺防御，植株常随光照方向略微倾斜。",
    caution: "不要把桶仙人掌当作安全水源；野外植株不应搬取。",
    tags: ["桶形", "鱼钩刺", "强光"],
  },
  {
    id: "kroenleinia-grusonii",
    zh: "金琥",
    scientific: "Kroenleinia grusonii",
    aliases: ["Echinocactus grusonii"],
    genus: "Kroenleinia",
    form: "球状与桶状",
    range: "墨西哥中东部，从 Zacatecas 到 San Luis Potosí 一带。",
    identification: "圆球至桶形，亮绿表皮，深棱，金黄色强刺，顶部白毛。",
    adaptation: "球体与褶棱提高储水效率，强刺提供遮阴和防御。",
    caution: "野外受威胁但栽培极常见；页面采用现行名，并保留园艺旧称。",
    tags: ["野外濒危", "栽培常见", "金色强刺"],
    note: "园艺标签仍常写作 Echinocactus grusonii。",
  },
  {
    id: "astrophytum-myriostigma",
    zh: "鸾凤玉",
    scientific: "Astrophytum myriostigma",
    genus: "Astrophytum",
    form: "球状与桶状",
    range: "墨西哥东北部干旱石灰岩地区。",
    identification: "多为五棱星形，无刺，灰绿表皮有白色绒点，黄花。",
    adaptation: "几何棱体减少暴晒面积，白点/绒毛有反光遮光作用。",
    caution: "忌长期潮湿；它适合讲“无刺也可能是仙人掌”。",
    tags: ["无刺星球", "几何形态", "白点表皮"],
  },
  {
    id: "mammillaria-bocasana",
    zh: "高砂球 / 粉扑仙人掌",
    scientific: "Mammillaria bocasana",
    genus: "Mammillaria",
    form: "乳突球",
    range: "墨西哥东北到中北部干旱区。",
    identification: "小球群生，密白毛状刺，常藏有钩刺，淡色小花近顶端成环。",
    adaptation: "乳突和毛刺提供遮阴、集水与防御，易分蘖成群。",
    caution: "通风排水是栽培关键，过湿容易腐烂。",
    tags: ["乳突球", "白毛", "入门种"],
  },
  {
    id: "ariocarpus-fissuratus",
    zh: "龟甲牡丹 / 活岩仙人掌",
    scientific: "Ariocarpus fissuratus",
    genus: "Ariocarpus",
    form: "岩生拟态",
    range: "美国西南得州至墨西哥北部石灰岩地。",
    identification: "贴地莲座，三角疣突具裂纹，几乎无刺，像岩屑或龟甲。",
    adaptation: "拟态隐蔽，粗大萝卜根和黏液组织储水，生长极慢。",
    caution: "Ariocarpus 属列入 CITES Appendix I；强烈建议只购买合法繁殖株。",
    tags: ["活岩拟态", "附录I", "慢生"],
  },
  {
    id: "lophophora-williamsii",
    zh: "乌羽玉",
    scientific: "Lophophora williamsii",
    genus: "Lophophora",
    form: "无刺纽扣",
    range: "得州南/西南部至墨西哥东北部及更南部部分地区。",
    identification: "蓝绿至灰绿无刺纽扣状茎，顶部绒毛，粉白花。",
    adaptation: "低矮贴地、粗根储水，石灰岩荒漠中成熟很慢。",
    caution: "多地受法律与贸易限制；页面只作保护和民族植物学层面的科普。",
    tags: ["无刺纽扣", "法律敏感", "脆弱物种"],
  },
  {
    id: "gymnocalycium-monvillei",
    zh: "碧岩玉",
    scientific: "Gymnocalycium monvillei",
    aliases: ["Gymnocalycium hybopleurum"],
    genus: "Gymnocalycium",
    form: "球状与桶状",
    range: "阿根廷西北至 Córdoba 一带干燥岩地。",
    identification: "低矮绿色球体，棱和疣突明显；园艺中常见粗白强刺型。",
    adaptation: "紧凑球体、低姿态和刺被帮助它适应干燥岩质环境。",
    caution: "“碧岩玉”中文名混用严重，需结合苗源和形态校订；本页保留常见旧名说明。",
    tags: ["裸萼球", "中文名混用", "强刺"],
    note: "市场标签可能还混用到其他裸萼球属强刺型，不能把中文名绝对等同唯一种。",
  },
  {
    id: "schlumbergera-truncata",
    zh: "蟹爪兰 / 感恩节仙人掌",
    scientific: "Schlumbergera truncata",
    genus: "Schlumbergera",
    form: "森林附生",
    range: "巴西东南部沿海山地雨林。",
    identification: "扁平分节茎，边缘有尖齿，花从节端开放。",
    adaptation: "附生或岩生，适应半阴、高湿、树上腐殖质环境。",
    caution: "不按荒漠球形仙人掌养；避免烈日和长期积水。",
    tags: ["森林仙人掌", "附生", "节日花"],
  },
  {
    id: "selenicereus-undatus",
    zh: "白肉火龙果",
    scientific: "Selenicereus undatus",
    aliases: ["Hylocereus undatus"],
    genus: "Selenicereus",
    form: "攀援附生",
    range: "墨西哥至中美洲，热带暖区广泛栽培。",
    identification: "攀援三棱波浪茎，气生根，夜开大型白花，红皮白肉果。",
    adaptation: "附生/半附生，借树干或岩壁攀援，夜花服务夜行传粉者。",
    caution: "比荒漠球形种更需温暖、水肥和支架；旧资料常写 Hylocereus。",
    tags: ["食用果", "夜开花", "攀援附生"],
  },
  {
    id: "rhipsalis-baccifera",
    zh: "浆果丝苇",
    scientific: "Rhipsalis baccifera",
    genus: "Rhipsalis",
    form: "森林附生",
    range: "美洲热带为主，并自然延伸到旧大陆热带地区。",
    identification: "细长下垂枝，刺退化，小白花和白色浆果。",
    adaptation: "附生在树干或岩壁上，利用森林湿润空气和腐殖质微环境。",
    caution: "它是仙人掌科的“反刻板印象”案例，养护不应长期暴晒干透。",
    tags: ["丝苇属", "旧大陆例外", "附生"],
  },
];

export const speciesDetails: Record<string, SpeciesDetail> = {
  "carnegiea-gigantea": {
    family: "Cactaceae",
    summary: "索诺兰荒漠的巨型储水柱，成熟后才会长出手臂状侧枝，是“荒漠水塔”最直观的样本。",
    habitat: "索诺兰荒漠的砾质平原、冲沟边缘和山麓坡地，常与灌木、帕洛佛得树和铁木树组成稀疏群落。",
    visual: {
      kind: "portrait",
      portrait: "saguaro",
      palette: "sonoran",
      features: ["树状巨柱", "手臂状侧枝", "顶部白花"],
      alt: "巨柱仙人掌的示意肖像：高大柱状茎、手臂状侧枝和明显纵棱。",
      caption: "原创图鉴肖像，强调树状柱体、纵棱和顶端开花位置。",
    },
    fieldMarks: ["单株可形成树状轮廓，老株有手臂状侧枝。", "绿色柱状茎有可伸缩纵棱，刺座沿棱排列。", "白色花多在茎顶附近开放，随后形成红色果实。"],
    habit: "极慢生的多年生柱状仙人掌，幼株常依赖灌木遮阴，成年植株以浅广根迅速利用短时降雨。",
    care: {
      light: "户外全日照最接近原生节律，幼株和盆栽苗需要逐步适应强光。",
      water: "生长期少量深浇后彻底干透，冬季低温时维持干燥。",
      soil: "以矿质沙砾为主，容器要深且排水快，避免泥炭长期湿黏。",
      temperature: "适合干热和大昼夜温差；长期低温潮湿会显著增加腐烂风险。",
      growthSeason: "春末到夏季雨后生长最明显，幼苗阶段尤其缓慢。",
      propagation: "主要靠种子繁殖，幼苗多年内只会缓慢增高。",
    },
    conservation: "局部地区有采挖与移植限制；野生大株是重要鸟类巢址和食物来源，不应搬取。",
    confusion: "容易和其他北美大型柱状仙人掌混淆，索诺兰分布、手臂位置和成熟株树状轮廓是关键线索。",
    taxonomy: "Carnegiea 属现以 C. gigantea 为核心代表，中文常称萨瓜罗或巨柱仙人掌。",
    relatedSpecies: ["ferocactus-wislizeni", "opuntia-ficus-indica", "selenicereus-undatus"],
    difficulty: "庭院展示困难，适合地栽气候区或长期科普观察。",
  },
  "opuntia-ficus-indica": {
    family: "Cactaceae",
    summary: "把扁平节片变成可食、可栽培、可储水的旱地作物，也是最容易解释“节片不是叶”的仙人掌。",
    habitat: "墨西哥原产，现已在地中海、非洲、澳洲和亚洲干热地区广泛栽培，常出现在坡地、路缘和农田边界。",
    visual: {
      kind: "portrait",
      portrait: "opuntia-pad",
      palette: "cultivated",
      features: ["扁平掌片", "芒刺", "梨形果"],
      alt: "梨果仙人掌的示意肖像：连续扁平掌片、刺座和梨形果。",
      caption: "原创图鉴肖像，突出掌片式光合茎和食用果实。",
    },
    fieldMarks: ["扁平卵形到倒卵形节片连续生长，外观像一片片掌。", "刺座常带细小倒钩芒刺，肉眼不一定明显但很容易扎入皮肤。", "花后形成红紫或黄色梨形浆果，常作食用果或饲料资源。"],
    habit: "多年生灌木状仙人掌，节片能脱落生根，耐旱但在栽培条件下会快速扩张。",
    care: {
      light: "强光到全日照，室内弱光会徒长并降低开花结果能力。",
      water: "生长期干透后浇透，长期缺水会皱缩但通常可恢复。",
      soil: "普通园土需加入大量砂砾和颗粒材料，地栽要避免积水洼地。",
      temperature: "喜温暖干燥，部分品系耐轻霜，但湿冷比单纯低温更危险。",
      growthSeason: "春夏生长、开花和结果明显，温暖地区可延长到秋季。",
      propagation: "最常用成熟节片扦插，切口晾干后再上盆或地栽。",
    },
    conservation: "栽培资源丰富，但在部分地区可成为入侵植物，种植前应确认本地管理要求。",
    confusion: "可和其他 Opuntia 物种或杂交栽培型混淆；果实、节片大小和刺座密度需要结合来源判断。",
    taxonomy: "园艺和农业资料中常以食用仙人掌、仙人掌果或 prickly pear 泛称，实际可能包含多个近缘栽培型。",
    relatedSpecies: ["cylindropuntia-bigelovii", "carnegiea-gigantea", "ferocactus-wislizeni"],
    difficulty: "入门友好，但需要防芒刺和防失控扩散。",
  },
  "cylindropuntia-bigelovii": {
    family: "Cactaceae",
    summary: "外表像毛绒玩具，真实接触却是倒钩刺教材；它靠容易脱落的节段完成快速无性扩张。",
    habitat: "美国西南和墨西哥西北部的荒漠平地、砾坡和干旱灌丛，常形成小片群落。",
    visual: {
      kind: "portrait",
      portrait: "cholla",
      palette: "sonoran",
      features: ["圆柱节片", "密集黄白刺", "易脱落关节"],
      alt: "泰迪熊仙人掌的示意肖像：分枝圆柱节、密集黄白刺和深色主干。",
      caption: "原创图鉴肖像，表现圆柱节片和密刺造成的毛绒视觉。",
    },
    fieldMarks: ["圆柱形节段密被黄白色刺，远看有毛绒感。", "节段连接处脆弱，容易挂在动物或鞋袜上脱落。", "下部常见较暗的木质化主干，上部形成密集分枝。"],
    habit: "灌木状多节仙人掌，以节段脱落、生根和再生建立群落，刺丛也会给小动物提供微栖地。",
    care: {
      light: "需要高光和充足直射，低光会使新节拉长变软。",
      water: "生长期极少量补水即可，浇水间隔要长并确保完全干透。",
      soil: "高比例矿质颗粒，容器底部和根颈必须通风。",
      temperature: "适合干热荒漠气候，潮湿冷凉环境不适合长期养护。",
      growthSeason: "春夏生长，雨后可快速抽出新节。",
      propagation: "脱落节段很容易生根，但操作必须用长夹和厚手套。",
    },
    conservation: "局部常见，科普展示重点应是安全距离和不可触摸提示。",
    confusion: "与其他 Cylindropuntia 相似，密刺、短粗节段和“泰迪熊”外观可作初步识别。",
    taxonomy: "原属 Opuntia 的圆柱节片类群现多处理在 Cylindropuntia。",
    relatedSpecies: ["opuntia-ficus-indica", "ferocactus-wislizeni", "carnegiea-gigantea"],
    difficulty: "不适合近距离家庭展示，安全管理比养护本身更重要。",
  },
  "ferocactus-wislizeni": {
    family: "Cactaceae",
    summary: "典型鱼钩刺桶仙人掌，强刺、顶端花环和略倾斜的桶状茎让它很适合讲荒漠防御。",
    habitat: "亚利桑那、索诺拉、新墨西哥南部和得州西部的砾质坡地、荒漠草灌地和冲积扇。",
    visual: {
      kind: "portrait",
      portrait: "barrel",
      palette: "sonoran",
      features: ["桶状茎", "鱼钩中央刺", "顶端花环"],
      alt: "鱼钩桶仙人掌的示意肖像：桶状多棱茎、弯钩强刺和顶端花环。",
      caption: "原创图鉴肖像，强调桶形储水茎和弯钩中央刺。",
    },
    fieldMarks: ["单生桶状到短柱状，纵棱深而连续。", "中央刺宽扁且向外弯曲，常呈鱼钩状。", "花多在顶端附近围成一圈，果实留在顶部。"],
    habit: "长寿、慢生的桶状仙人掌，以强刺遮阴防食，体内储水组织支撑旱季。",
    care: {
      light: "需要强光，全日照下棱和刺最紧实。",
      water: "春夏少量浇水，宁干勿湿；雨季地栽也要排水快。",
      soil: "矿质颗粒、火山石、粗砂和少量腐殖质即可。",
      temperature: "耐热，能承受短时冷凉，但湿冷环境容易伤根。",
      growthSeason: "春末至夏季，开花通常需要成熟株和充足光照。",
      propagation: "以种子为主，幼苗到成株需要多年。",
    },
    conservation: "野外不应采挖；不要把桶仙人掌当作可靠水源，这常造成植株破坏。",
    confusion: "可与 Echinocactus、Kroenleinia 或其他 Ferocactus 混淆，鱼钩刺和分布范围是关键。",
    taxonomy: "Ferocactus 意为强刺仙人掌，属名本身就提示识别重点。",
    relatedSpecies: ["kroenleinia-grusonii", "carnegiea-gigantea", "cylindropuntia-bigelovii"],
    difficulty: "中等，关键是高光、少水和根颈通风。",
  },
  "kroenleinia-grusonii": {
    family: "Cactaceae",
    summary: "园艺市场最熟悉的“金色球”，但野外种群并不轻松；它也是旧名和现行名对照的好例子。",
    habitat: "墨西哥中东部干旱石灰岩峡谷和坡地，野外分布范围比栽培流通范围窄得多。",
    visual: {
      kind: "portrait",
      portrait: "barrel",
      palette: "limestone",
      features: ["金黄色强刺", "深棱", "顶部白毛"],
      alt: "金琥的示意肖像：亮绿色球体、深棱、金黄色强刺和顶部白毛。",
      caption: "原创图鉴肖像，页面采用现行名 Kroenleinia grusonii，并保留园艺旧名。",
    },
    fieldMarks: ["亮绿色球体到桶形茎，棱深且整齐。", "刺呈金黄色，成熟株顶部有明显白色绒毛区。", "园艺苗常圆整饱满，老株可逐渐伸长成桶状。"],
    habit: "慢生球状至桶状仙人掌，棱褶用于储水体积变化，强刺兼具遮阴、防食和边界保护作用。",
    care: {
      light: "高光到全日照，幼苗和室内转户外时需要逐步驯化。",
      water: "生长期干透后浇透，休眠或低温期几乎断水。",
      soil: "矿质颗粒占比高，少量腐殖质即可，盆口和根颈要通风。",
      temperature: "喜温暖干燥，可短时耐低温，但低温加湿土最危险。",
      growthSeason: "春夏缓慢生长，成熟大株才较易开花。",
      propagation: "常用种子繁殖，园艺繁殖量大，避免购买来历不明野采株。",
    },
    conservation: "野外受威胁而栽培极常见，科普时应把“市场常见”和“野外安全”分开说明。",
    confusion: "常被写作 Echinocactus grusonii；与其他桶状仙人掌相比，金黄色刺和白毛顶冠非常醒目。",
    taxonomy: "POWO 当前接受名为 Kroenleinia grusonii，Echinocactus grusonii 作为旧名/异名处理。",
    relatedSpecies: ["ferocactus-wislizeni", "astrophytum-myriostigma", "gymnocalycium-monvillei"],
    difficulty: "入门到中等，光照和排水做到位就稳定。",
  },
  "astrophytum-myriostigma": {
    family: "Cactaceae",
    summary: "无刺、星形、多白点的几何仙人掌，特别适合纠正“仙人掌一定满身刺”的印象。",
    habitat: "墨西哥东北部干旱石灰岩坡地和灌丛间隙，常在强光、薄土和矿质基质中生长。",
    visual: {
      kind: "portrait",
      portrait: "star-ball",
      palette: "limestone",
      features: ["五棱星形", "无刺", "白色绒点"],
      alt: "鸾凤玉的示意肖像：五棱星形球体、无刺表面和白色绒点。",
      caption: "原创图鉴肖像，突出无刺星形棱体和白点表皮。",
    },
    fieldMarks: ["通常五棱，俯视接近星形，也有更多棱的变异。", "无刺或近无刺，表皮覆盖白色绒点。", "黄色花从顶部开放，球体几何感强。"],
    habit: "小型到中型球状仙人掌，白色绒点可反射强光，几何棱体减少暴晒面积。",
    care: {
      light: "明亮高光，夏季极端暴晒和闷热时可给轻微遮阴。",
      water: "生长期干透后少量浇透，避免连续阴雨湿盆。",
      soil: "石灰岩感矿质颗粒土较合适，排水优先于肥力。",
      temperature: "喜温暖干燥，冬季凉爽干燥有利于维持株型。",
      growthSeason: "春秋较稳，酷暑闷湿时生长放慢。",
      propagation: "以种子繁殖为主，园艺中也常见选育品系。",
    },
    conservation: "栽培常见，野外原生地仍应避免采挖和破坏。",
    confusion: "可和其他 Astrophytum 混淆，A. myriostigma 的无刺白点和规则棱体最典型。",
    taxonomy: "Astrophytum 意为星形植物，属名正好对应俯视轮廓。",
    relatedSpecies: ["kroenleinia-grusonii", "mammillaria-bocasana", "ariocarpus-fissuratus"],
    difficulty: "中等，怕长期潮湿，适合有通风条件的窗台或温室。",
  },
  "mammillaria-bocasana": {
    family: "Cactaceae",
    summary: "毛茸茸的入门小球，但白毛中藏着钩刺；它用乳突结构替代连续纵棱。",
    habitat: "墨西哥中北部干旱灌丛和石质坡地，常在岩缝、灌木间或薄土处形成小群。",
    visual: {
      kind: "portrait",
      portrait: "mammillaria",
      palette: "limestone",
      features: ["乳突球", "白毛刺", "花环"],
      alt: "高砂球的示意肖像：小球群生、密白毛刺和近顶部花环。",
      caption: "原创图鉴肖像，表现乳突球属的突起结构和毛刺。",
    },
    fieldMarks: ["植株小球状并容易群生，表面由乳突而非连续棱组成。", "白色毛状刺覆盖球体，内部常有较硬钩刺。", "小花常在近顶部形成环状带。"],
    habit: "小型群生仙人掌，乳突和毛刺提供微遮阴，也能减弱蒸腾和防御取食者。",
    care: {
      light: "明亮光照到柔和直射，长期弱光会拉长失去球形。",
      water: "春秋干透后浇透，夏季闷湿和冬季低温都要控水。",
      soil: "细颗粒和粗颗粒混合，保持透气，盆不要过大。",
      temperature: "温暖通风最好，冬季可偏凉但要干燥。",
      growthSeason: "春季开花和分蘖明显，秋季也可恢复生长。",
      propagation: "可播种，也可分离侧芽晾干后扦插。",
    },
    conservation: "常见栽培种，采购时仍应选择人工繁殖来源。",
    confusion: "白毛外观容易让人忽略钩刺；与其他 Mammillaria 的区分需要看乳突、腋部毛和花环位置。",
    taxonomy: "Mammillaria 的识别重点是乳突结构，中文名中的“球”只是园艺外观描述。",
    relatedSpecies: ["astrophytum-myriostigma", "gymnocalycium-monvillei", "ariocarpus-fissuratus"],
    difficulty: "入门友好，但需要防闷湿和防钩刺。",
  },
  "ariocarpus-fissuratus": {
    family: "Cactaceae",
    summary: "像岩屑一样贴地生长的“活岩”仙人掌，慢生、拟态和保护状态是它的三条主线。",
    habitat: "得州西南到墨西哥北部的石灰岩砾地、低坡和干旱灌丛，常半埋在矿质土中。",
    visual: {
      kind: "portrait",
      portrait: "ariocarpus",
      palette: "rock",
      features: ["贴地莲座", "龟裂疣突", "粗大根"],
      alt: "龟甲牡丹的示意肖像：贴地莲座、龟裂三角疣突和岩石拟态外观。",
      caption: "原创图鉴肖像，强调拟态岩生和龟裂疣突。",
    },
    fieldMarks: ["几乎无刺，植株低伏贴地，常像一组岩屑。", "三角形疣突表面有裂纹或沟槽，排列成莲座。", "花从中心开放，地下有粗大的萝卜状根。"],
    habit: "极慢生岩生仙人掌，靠拟态减少被发现概率，并以粗根和黏液组织储水。",
    care: {
      light: "高光但避免闷热暴晒，幼株可给柔和遮阴。",
      water: "生长期少量、间隔很长地浇水，休眠期保持干燥。",
      soil: "近全矿质土，颗粒稳定且根颈露出通风，深盆更适合粗根。",
      temperature: "喜欢干燥、通风和昼夜温差，湿热环境容易烂根。",
      growthSeason: "春秋缓慢生长，成熟后秋季开花较常见。",
      propagation: "人工播种为主，生长慢，不适合追求快速成景。",
    },
    conservation: "Ariocarpus 属列入 CITES Appendix I，强烈建议只选择可追溯人工繁殖株。",
    confusion: "常与其他岩牡丹属物种混淆，裂纹疣突、分布和花色需要结合判断。",
    taxonomy: "属内物种保护要求高，页面只做识别和保护科普，不鼓励采集。",
    relatedSpecies: ["lophophora-williamsii", "astrophytum-myriostigma", "mammillaria-bocasana"],
    difficulty: "高，适合有慢生多肉经验的人。",
  },
  "lophophora-williamsii": {
    family: "Cactaceae",
    summary: "无刺、低矮、法律和文化语境都很复杂的纽扣状仙人掌，适合用来讲保护边界。",
    habitat: "得州南部到墨西哥东北部及邻近地区的石灰岩荒漠灌丛，常低伏在灌木间或砾地中。",
    visual: {
      kind: "portrait",
      portrait: "button",
      palette: "rock",
      features: ["无刺纽扣", "顶部绒毛", "粉白花"],
      alt: "乌羽玉的示意肖像：低矮无刺纽扣状茎、顶部绒毛和粉白花。",
      caption: "原创图鉴肖像，只作保护和形态科普，不呈现采集或使用情境。",
    },
    fieldMarks: ["蓝绿到灰绿色低矮球体，顶部略凹并有绒毛。", "无明显刺，棱低而圆钝，植株常半埋。", "粉白色小花从顶部绒毛区开放。"],
    habit: "极慢生低矮仙人掌，粗根储水，靠贴地形态和灰绿色体色降低暴露。",
    care: {
      light: "明亮高光，避免幼株突然暴晒。",
      water: "生长期少量浇水并充分干透，冬季休眠保持干燥。",
      soil: "高矿物质、排水快的深盆基质，根颈不可闷湿。",
      temperature: "适合温暖干燥和凉爽干燥冬季，湿冷容易损伤。",
      growthSeason: "春夏缓慢生长，成熟株可在温暖季开花。",
      propagation: "以合法人工播种为主，生长慢且需遵守所在地法律。",
    },
    conservation: "多地受法律、贸易和采集限制；科普应明确不鼓励采挖、交易或使用。",
    confusion: "可和 Lophophora 其他种或无刺小型仙人掌混淆，产地和花部特征很重要。",
    taxonomy: "页面保留民族植物学和保护语境，不涉及使用指导。",
    relatedSpecies: ["ariocarpus-fissuratus", "gymnocalycium-monvillei", "astrophytum-myriostigma"],
    difficulty: "高，法规和来源合规比养护难度更重要。",
  },
  "gymnocalycium-monvillei": {
    family: "Cactaceae",
    summary: "中文园艺名“碧岩玉”常被混用；这里把它作为强刺裸萼球属代表，重点展示岩地习性、粗刺和命名歧义。",
    habitat: "阿根廷西北至 Córdoba 一带的干燥岩地、坡地和开阔草灌地，常经历强光、风和季节性干湿变化。",
    visual: {
      kind: "portrait",
      portrait: "barrel",
      palette: "rock",
      features: ["低矮球体", "粗白强刺", "裸萼球属"],
      alt: "碧岩玉的示意肖像：低矮绿色球体、明显棱疣和粗白强刺。",
      caption: "原创图鉴肖像，按 Gymnocalycium monvillei 的强刺球状形态做科普示意。",
    },
    fieldMarks: ["低矮绿色球体，棱由圆钝疣突组织成块状节奏。", "刺常较粗，白色到淡褐色，成熟株显得硬朗。", "花部萼筒较光滑，符合裸萼球属“裸萼”识别方向。"],
    habit: "南美岩地球状仙人掌，靠紧凑体形、粗刺遮阴和季节性休眠度过干燥期。",
    care: {
      light: "明亮直射到高光环境，夏季闷热时可避开最强午后暴晒。",
      water: "春秋生长期干透后浇透，酷暑闷湿和冬季低温时显著控水。",
      soil: "矿质颗粒为主，可有少量腐殖质；根系不喜欢长期湿冷。",
      temperature: "喜温暖通风，也能接受凉爽干燥冬季；低温必须配合干盆。",
      growthSeason: "春秋较稳，夏季高温区可能短暂停滞。",
      propagation: "多以种子繁殖，园艺强刺型应记录来源，避免只凭中文名流转。",
    },
    conservation: "购买人工繁殖苗即可满足观赏需求；野外信息和产地标签要谨慎使用。",
    confusion: "“碧岩玉”可被商家用于 G. monvillei、G. hybopleurum 或其他强刺裸萼球，不能把中文名当作唯一鉴定依据。",
    taxonomy: "本页以 Gymnocalycium monvillei 为主名，并把 G. hybopleurum 作为常见混用/异名线索提示。",
    relatedSpecies: ["kroenleinia-grusonii", "mammillaria-bocasana", "lophophora-williamsii"],
    difficulty: "中等，关键是高光、通风和分季节控水。",
  },
  "schlumbergera-truncata": {
    family: "Cactaceae",
    summary: "森林里的仙人掌，扁平节状茎和节端花说明仙人掌科不只属于烈日荒漠。",
    habitat: "巴西东南部沿海山地雨林，常附生或岩生于树干、枝杈和湿润岩壁的腐殖质环境。",
    visual: {
      kind: "portrait",
      portrait: "forest-segment",
      palette: "forest",
      features: ["扁平节茎", "尖齿边缘", "节端开花"],
      alt: "蟹爪兰的示意肖像：链状扁平节茎、尖齿边缘和节端花。",
      caption: "原创图鉴肖像，强调森林附生仙人掌的链状节片。",
    },
    fieldMarks: ["扁平节状茎连续连接，节缘有明显尖齿。", "花从节端开放，花被不完全径向对称。", "植株常下垂，枝条柔软，不像荒漠球状种。"],
    habit: "附生或岩生仙人掌，利用树上腐殖质和湿润空气，习性更接近森林附生植物。",
    care: {
      light: "明亮散射光或柔和晨光，避免长期烈日暴晒。",
      water: "基质表层干后浇水，花芽形成期避免剧烈干湿波动。",
      soil: "疏松、有机质和颗粒兼具，排水好但不必像荒漠球那样极矿质。",
      temperature: "温暖湿润但要通风，花芽诱导常需要较凉夜温。",
      growthSeason: "春夏长新节，秋冬在短日照和凉夜条件下开花。",
      propagation: "成熟节段扦插很容易，切口晾干后插入微湿基质。",
    },
    conservation: "常见栽培节日花，原生森林栖息地保护仍值得说明。",
    confusion: "常和 S. x buckleyi 或圣诞仙人掌混称，S. truncata 的节缘尖齿更明显。",
    taxonomy: "中文“蟹爪兰”常覆盖多个 Schlumbergera 栽培型，具体种和杂交背景需看花和节片。",
    relatedSpecies: ["rhipsalis-baccifera", "selenicereus-undatus", "opuntia-ficus-indica"],
    difficulty: "入门友好，但养法应按森林附生植物处理。",
  },
  "selenicereus-undatus": {
    family: "Cactaceae",
    summary: "从夜开大花到火龙果，它展示了仙人掌科的攀援、附生和食用果实路线。",
    habitat: "墨西哥至中美洲一带的热带季节性森林和岩壁环境，现已在全球热带、亚热带暖区栽培。",
    visual: {
      kind: "portrait",
      portrait: "climbing-rib",
      palette: "forest",
      features: ["三棱攀援茎", "气生根", "夜开大花"],
      alt: "白肉火龙果的示意肖像：三棱攀援茎、气生根、大型白花和红皮果。",
      caption: "原创图鉴肖像，突出攀援茎、夜开花和火龙果。",
    },
    fieldMarks: ["三棱波浪状绿色茎，可攀援或下垂。", "节间常长气生根，用来附着支撑物。", "夜开大型白花，结果为红皮白肉火龙果。"],
    habit: "攀援或半附生仙人掌，借树干、岩壁或支架向上生长，夜间开花以匹配夜行传粉者。",
    care: {
      light: "高光到柔和全日照，炎热地区午后可适当遮阴。",
      water: "比荒漠球状种需水更多，生长期保持干湿循环，不可长期积水。",
      soil: "排水好的有机颗粒混合基质，地栽需支架和肥力。",
      temperature: "喜温暖，不耐长期低温，结果需要足够热量和光照。",
      growthSeason: "暖季快速抽枝、开花和结果，低温期减缓。",
      propagation: "枝条扦插极易成活，切口晾干后上架栽培。",
    },
    conservation: "栽培资源非常广，科普重点是旧属名和栽培管理，而非野采。",
    confusion: "旧资料常写 Hylocereus undatus，也可能与红肉或黄皮火龙果类群混称。",
    taxonomy: "按较新的处理，Hylocereus 常并入 Selenicereus，本页保留旧名帮助检索。",
    relatedSpecies: ["schlumbergera-truncata", "rhipsalis-baccifera", "opuntia-ficus-indica"],
    difficulty: "中等，空间、支架和温度比控水更关键。",
  },
  "rhipsalis-baccifera": {
    family: "Cactaceae",
    summary: "细丝般下垂的森林仙人掌，也是少数自然分布跨到旧大陆热带的仙人掌科成员。",
    habitat: "美洲热带湿润森林为主，并在非洲、马达加斯加和斯里兰卡等旧大陆热带有自然分布记录。",
    visual: {
      kind: "portrait",
      portrait: "rhipsalis",
      palette: "forest",
      features: ["细长下垂枝", "退化刺", "白色浆果"],
      alt: "浆果丝苇的示意肖像：细长下垂绿色枝条、小白花和白色浆果。",
      caption: "原创图鉴肖像，表现丝苇属的下垂枝条和森林附生习性。",
    },
    fieldMarks: ["枝条细长、柔软、下垂，刺明显退化。", "小白花不显眼，随后形成白色或半透明浆果。", "整体更像森林附生枝条，而不是典型荒漠多肉球。"],
    habit: "附生或岩生，利用树皮裂缝、腐殖质和空气湿度，耐干能力来自肉质枝而非荒漠强刺。",
    care: {
      light: "明亮散射光，避免强烈直射晒伤细枝。",
      water: "保持轻度干湿循环，不能长期干到枝条严重皱缩。",
      soil: "疏松附生型基质，可用树皮、椰壳、颗粒和少量腐殖质。",
      temperature: "温暖、通风、空气湿度略高更好，不耐霜冻。",
      growthSeason: "温暖季持续抽枝，环境稳定时可开小花并结果。",
      propagation: "枝条扦插容易，数节为一段更稳定。",
    },
    conservation: "作为“反刻板印象”物种，适合说明仙人掌科也有森林和附生路线。",
    confusion: "可和其他 Rhipsalis 或 Hatiora 类群混淆，枝形、花果和来源记录需合看。",
    taxonomy: "Rhipsalis baccifera 的跨大陆自然分布常用于讨论仙人掌科传播史。",
    relatedSpecies: ["schlumbergera-truncata", "selenicereus-undatus", "mammillaria-bocasana"],
    difficulty: "入门到中等，关键是散射光和别用荒漠球的极端干养法。",
  },
};

export const featuredPlants = [
  {
    name: "Lithops aucampiae",
    zh: "日轮玉",
    family: "Aizoaceae",
    habitat: "South African quartz flats",
    strategy: "mimicry + buried leaf pair",
  },
  {
    name: "Kroenleinia grusonii",
    zh: "金琥",
    family: "Cactaceae",
    habitat: "Mexican limestone desert scrub",
    strategy: "ribbed stem expansion + areoles",
  },
  {
    name: "Haloxylon ammodendron",
    zh: "梭梭",
    family: "Amaranthaceae",
    habitat: "Central Asian sandy desert",
    strategy: "leafless photosynthetic shoots",
  },
  {
    name: "Fouquieria splendens",
    zh: "红刺木",
    family: "Fouquieriaceae",
    habitat: "Sonoran and Chihuahuan desert slopes",
    strategy: "rain-triggered leaves",
  },
];

export const adaptations = [
  ["CAM photosynthesis", "夜间打开气孔吸收二氧化碳，白天关闭气孔减少水分散失。"],
  ["Succulent storage", "叶、茎、根或茎基形成储水组织，缓冲雨季与旱季之间的落差。"],
  ["Salt tolerance", "盐腺、盐囊和肉质小枝帮助植物在盐碱沙地维持渗透平衡。"],
  ["Sand anchoring", "深根、须根网、匍匐枝或灌木骨架把流动沙固定成可居住表面。"],
  ["Dormancy rhythm", "干旱期落叶或休眠，雨后迅速展叶、开花、结籽。"],
];

export const habitatIndex = [
  ["Quartz flats", "Aizoaceae / Anacampserotaceae"],
  ["Limestone scrub", "Cactaceae / Agave / Fouquieria"],
  ["Spiny thicket", "Didiereaceae / Euphorbiaceae / Apocynaceae"],
  ["Saline margins", "Amaranthaceae / Tamaricaceae / Plumbaginaceae"],
  ["Mobile dunes", "Poaceae / Polygonaceae / Fabaceae"],
  ["Rain-pulse flats", "Brassicaceae / Boraginaceae / Nyctaginaceae"],
];

export const classificationNotes = [
  ["Agavaceae", "并入 Asparagaceae 天门冬科，这里用现行科名收录 Agave / Yucca。"],
  ["Chenopodiaceae", "并入 Amaranthaceae 苋科，梭梭、盐角草、滨藜等放在此处。"],
  ["Asclepiadaceae", "并入 Apocynaceae 夹竹桃科，犀角、沙漠玫瑰等按广义夹竹桃科处理。"],
  ["Xanthorrhoeaceae", "APG IV 以后这里采用 Asphodelaceae 阿福花科。"],
  ["Welwitschiaceae", "百岁兰科是裸子植物科，本站因其极端旱生策略而例外收录。"],
];

export const sources = [
  ["Kew Plants of the World Online", "https://powo.science.kew.org/"],
  ["Kew: Saguaro cactus", "https://www.kew.org/plants/saguaro"],
  ["Angiosperm Phylogeny Group IV", "https://academic.oup.com/botlinnean/article/181/1/1/2416499"],
  ["Arizona-Sonora Desert Museum Cactaceae", "https://www.desertmuseum.org/books/nhsd_cactus_.php"],
  ["National Park Service: Saguaro facts", "https://www.nps.gov/articles/saguaro-cactus-facts.htm"],
  ["CITES Cactaceae Checklist", "https://www.kew.org/sites/default/files/2019-02/CITES%20Cactaceae%20Checklist%20Third%20Edition.pdf"],
];
