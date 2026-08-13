import http from "node:http";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const STATIC_DIR = path.dirname(__dirname);
const PORT = Number(process.env.PORT || 3018);
const CACHE_DIR = path.join(__dirname, "cache");
const CACHE_FILE = path.join(CACHE_DIR, "regulatory-news.json");
const REFRESH_MS = Number(process.env.REFRESH_MS || 30 * 60 * 1000);

const sources = [
  {
    source: "U.S. CPSC",
    category: "美国召回",
    url: "https://www.cpsc.gov/Newsroom/CPSC-RSS-Feed/Recalls-RSS"
  },
  {
    source: "GOV.UK OPSS",
    category: "英国商品安全",
    url: "https://www.gov.uk/product-safety-alerts-reports-recalls.atom"
  },
  {
    source: "EU Taxation & Customs",
    category: "欧盟税务海关",
    url: "https://taxation-customs.ec.europa.eu/node/2/rss_en"
  },
  {
    source: "EU RASFF",
    category: "欧盟食品安全",
    url: "https://webgate.ec.europa.eu/rasff-window/backend/public/consumer/rss/all/"
  }
];

const fallbackItems = [
  {
    source: "EU Safety Gate",
    category: "欧盟产品安全",
    title: "欧盟 Safety Gate 持续发布非食品危险产品预警",
    summary: "适合跟踪玩具、电子、小家电、儿童用品、饰品等类目的召回、禁售和整改风险。",
    url: "https://ec.europa.eu/safety-gate/",
    publishedAt: new Date().toISOString()
  }
];

function stripTags(value = "") {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#39;/g, "'")
    .replace(/&quot;/g, "\"")
    .replace(/\s+/g, " ")
    .trim();
}

function classifyRiskText(text) {
  const lower = text.toLowerCase();
  const risks = [];
  if (/recall|recalled|risk of serious injury|injury|death|hazard/.test(lower)) risks.push("召回/伤害风险");
  if (/children|child|toy|plush|baby|infant|kids/.test(lower)) risks.push("儿童用品");
  if (/battery|charger|electrical|drill|plug|adapter|lamp|power/.test(lower)) risks.push("带电/电气安全");
  if (/furniture|dresser|tip-over|entrapment|storage unit/.test(lower)) risks.push("家具倾倒风险");
  if (/chemical|lead|phthalate|cadmium|substance/.test(lower)) risks.push("化学物质");
  if (/food|allergen|contamination|salmonella|listeria/.test(lower)) risks.push("食品安全");
  if (/vat|customs|tariff|import|tax/.test(lower)) risks.push("税务/清关");
  return risks.length ? risks : ["商品合规"];
}

function extractSignal(text) {
  const lower = text.toLowerCase();
  if (/foreign bod|metal|plastic|glass|migration/.test(lower)) return "异物/迁移风险";
  if (/allergen|undeclared|milk|peanut|gluten|soy/.test(lower)) return "过敏原风险";
  if (/norovirus|salmonella|listeria|e\. coli|contamination|toxin|enterotoxin|histamine/.test(lower)) return "污染/微生物风险";
  if (/tip-over|entrapment|dresser|furniture/.test(lower)) return "家具倾倒风险";
  if (/battery|charger|electrical|plug|adapter|lamp|drill/.test(lower)) return "电气安全风险";
  if (/toy|children|child|plush|baby/.test(lower)) return "儿童用品风险";
  if (/vat|customs|tariff|import|tax/.test(lower)) return "税务清关变化";
  if (/recall|recalled/.test(lower)) return "召回风险";
  return "合规风险";
}

function productHint(text) {
  const lower = text.toLowerCase();
  if (/oyster|cheese|cream|cocoa|fruit|food|meat|fish|rice|noodle|tea|coffee/.test(lower)) return "食品、农产品或食品原料";
  if (/dresser|furniture|cabinet|drawer/.test(lower)) return "家具、收纳柜或家居用品";
  if (/drill|charger|battery|lamp|electrical|plug/.test(lower)) return "电子电器或带电工具";
  if (/toy|plush|children|baby|infant/.test(lower)) return "玩具、儿童用品或母婴产品";
  if (/cosmetic|cream|lotion/.test(lower)) return "美妆个护产品";
  return "同类产品";
}

function buildChineseSummary(item) {
  const text = `${item.title} ${item.summary}`;
  const risks = classifyRiskText(text);
  const category = risks[0];
  const signal = extractSignal(text);
  const product = productHint(text);
  if (item.category === "欧盟食品安全") {
    return `欧盟食品安全系统发布了关于${product}的${signal}公告。若你销售食品、食品原料、农产品或食品接触材料，需重点核对供应商批次、成分标签、污染风险和进口国检测要求。`;
  }
  if (item.category === "美国召回") {
    return `美国 CPSC 发布了${product}相关的${signal}信息。若你的产品结构、用途或目标人群相近，应检查是否存在同类安全隐患、强制标准或召回风险。`;
  }
  if (item.category === "英国商品安全") {
    return `英国商品安全公告涉及${product}，风险类型为${signal}。英国站卖家应检查产品标签、说明书、检测报告和平台合规资料是否覆盖该类风险。`;
  }
  if (item.category === "欧盟税务海关") {
    return `欧盟税务海关发布相关动态，可能影响进口申报、VAT、关税或清关资料。卖家应结合目标国家更新售价和税费测算。`;
  }
  return `该公告来自 ${item.source}，涉及${category}。建议把它作为选品、上架和供应商审核前的风险排查参考。`;
}

function buildChineseTitle(item) {
  const text = `${item.title} ${item.summary}`;
  const product = productHint(text);
  const signal = extractSignal(text);
  if (item.category === "欧盟食品安全") return `欧盟通报：${product}存在${signal}`;
  if (item.category === "美国召回") return `美国召回：${product}存在${signal}`;
  if (item.category === "英国商品安全") return `英国公告：${product}存在${signal}`;
  if (item.category === "欧盟税务海关") return `欧盟税务海关：关注${signal}`;
  return `${item.category || "海外合规"}：${product}存在${signal}`;
}

function buildSellerAction(item) {
  const risks = classifyRiskText(`${item.title} ${item.summary}`);
  const signal = extractSignal(`${item.title} ${item.summary}`);
  if (item.category === "欧盟食品安全") return `商家动作：核对是否销售相近食品或原料；重点检查批次、产地、过敏原、污染物、标签和进口检测资料。`;
  if (risks.includes("儿童用品")) return "如果你卖玩具、毛绒、儿童家具或儿童用品，先核对同类产品是否涉及召回或强制标准。";
  if (risks.includes("带电/电气安全")) return "如果你卖电子电器、充电器、灯具或带电工具，优先检查认证、插头、电池和说明书。";
  if (risks.includes("家具倾倒风险")) return "如果你卖收纳柜、抽屉柜或家具，重点检查防倾倒配件、安装说明和警示标签。";
  if (risks.includes("食品安全")) return "如果你卖食品、厨具或食品接触材料，注意成分、污染、标签和批次追溯。";
  if (risks.includes("税务/清关")) return "如果你做欧洲或美国市场，建议同步更新税费、清关和售价测算模型。";
  return `商家动作：查看原文，判断你的产品、材料、类目或目标市场是否涉及${signal}。`;
}

function pick(block, names) {
  for (const name of names) {
    const match = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)<\\/${name}>`, "i"));
    if (match) return stripTags(match[1]);
  }
  return "";
}

function pickLink(block) {
  const href = block.match(/<link[^>]+href=["']([^"']+)["']/i);
  if (href) return href[1];
  return pick(block, ["link", "guid", "id"]);
}

function parseFeed(xml, sourceConfig) {
  const blocks = xml.match(/<item[\s\S]*?<\/item>|<entry[\s\S]*?<\/entry>/gi) || [];
  return blocks.map((block) => {
    const title = pick(block, ["title"]);
    const summary = pick(block, ["description", "summary", "content"]);
    const publishedAt = pick(block, ["pubDate", "published", "updated", "dc:date"]);
    return {
      source: sourceConfig.source,
      category: sourceConfig.category,
      title,
      summary: summary.slice(0, 220),
      zhSummary: "",
      sellerAction: "",
      url: pickLink(block) || sourceConfig.url,
      publishedAt: publishedAt || new Date().toISOString()
    };
  }).filter((item) => item.title && item.url);
}

async function fetchSource(sourceConfig) {
  const response = await fetch(sourceConfig.url, {
    headers: {
      "User-Agent": "trade-jiandengcun-regulatory-watch/0.1",
      "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml"
    }
  });
  if (!response.ok) throw new Error(`${sourceConfig.source} ${response.status}`);
  return parseFeed(await response.text(), sourceConfig);
}

function dedupe(items) {
  const seen = new Set();
  return items.filter((item) => {
    const key = `${item.source}:${item.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function enrichItems(items) {
  return items.map((item) => ({
    ...item,
    zhTitle: item.zhTitle || buildChineseTitle(item),
    riskType: item.riskType || extractSignal(`${item.title} ${item.summary}`),
    zhSummary: item.zhSummary || buildChineseSummary(item),
    sellerAction: item.sellerAction || buildSellerAction(item)
  }));
}

async function refreshNews() {
  const batches = await Promise.allSettled(sources.map(fetchSource));
  const items = dedupe(batches.flatMap((result) => result.status === "fulfilled" ? result.value : []))
    .sort((a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime());
  const payload = {
    updatedAt: new Date().toISOString(),
    sources,
    items: enrichItems(items.length ? items : fallbackItems)
  };
  await mkdir(CACHE_DIR, { recursive: true });
  await writeFile(CACHE_FILE, JSON.stringify(payload, null, 2));
  return payload;
}

async function readCache() {
  try {
    const raw = await readFile(CACHE_FILE, "utf8");
    const payload = JSON.parse(raw);
    const age = Date.now() - new Date(payload.updatedAt).getTime();
    if (age < REFRESH_MS) return { ...payload, items: enrichItems(payload.items || []) };
  } catch {
    // Cache miss; refresh below.
  }
  return refreshNews();
}

function sendJson(res, statusCode, body) {
  res.writeHead(statusCode, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Cache-Control": "public, max-age=600"
  });
  res.end(JSON.stringify(body));
}

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".json": "application/json; charset=utf-8"
};

async function sendStatic(res, pathname) {
  const cleanPath = decodeURIComponent(pathname).replace(/^\/+/, "") || "index.html";
  const filePath = path.resolve(STATIC_DIR, cleanPath);
  if (!filePath.startsWith(STATIC_DIR) || filePath.includes(`${path.sep}server${path.sep}`)) {
    sendJson(res, 403, { error: "Forbidden" });
    return;
  }
  try {
    const fileStat = await stat(filePath);
    const finalPath = fileStat.isDirectory() ? path.join(filePath, "index.html") : filePath;
    const body = await readFile(finalPath);
    const ext = path.extname(finalPath);
    res.writeHead(200, {
      "Content-Type": mimeTypes[ext] || "application/octet-stream",
      "Cache-Control": "no-cache"
    });
    res.end(body);
  } catch {
    sendJson(res, 404, { error: "Not found" });
  }
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname === "/health") {
    sendJson(res, 200, { ok: true });
    return;
  }
  if (url.pathname === "/api/regulatory-news") {
    try {
      const limit = Math.min(Number(url.searchParams.get("limit") || 12), 30);
      const category = url.searchParams.get("category");
      const payload = await readCache();
      const items = category && category !== "all"
        ? payload.items.filter((item) => item.category === category)
        : payload.items;
      sendJson(res, 200, { ...payload, items: items.slice(0, limit) });
    } catch (error) {
      sendJson(res, 200, {
        updatedAt: new Date().toISOString(),
        items: fallbackItems,
        error: error.message
      });
    }
    return;
  }
  await sendStatic(res, url.pathname);
});

server.listen(PORT, () => {
  console.log(`trade-jiandengcun-api listening on ${PORT}`);
});

refreshNews().catch((error) => {
  console.warn("initial regulatory news refresh failed:", error.message);
});

setInterval(() => {
  refreshNews().catch((error) => {
    console.warn("scheduled regulatory news refresh failed:", error.message);
  });
}, REFRESH_MS);
