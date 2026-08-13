const countryData = {
  de: {
    name: "德国",
    currency: "欧",
    directShipCny: 42,
    warehouseShipCny: 18,
    warehouseStorageCny: 7,
    vatRate: 19,
    minMargin: 12,
    notes: "德国站对 CE、WEEE、包装法 LUCID、欧盟负责人信息更敏感，电子类商品要优先确认认证与标签。"
  },
  fr: {
    name: "法国",
    currency: "欧",
    directShipCny: 45,
    warehouseShipCny: 19,
    warehouseStorageCny: 8,
    vatRate: 20,
    minMargin: 12,
    notes: "法国常见关注点包括 EPR、包装、纺织品标签和法语说明，Listing 文案最好本地化。"
  },
  us: {
    name: "美国",
    currency: "美元",
    directShipCny: 55,
    warehouseShipCny: 25,
    warehouseStorageCny: 9,
    vatRate: 0,
    minMargin: 15,
    notes: "美国需关注 FCC、CPSIA、FDA、加州 Prop 65 等要求，具体取决于类目和材料。"
  },
  uk: {
    name: "英国",
    currency: "英镑",
    directShipCny: 44,
    warehouseShipCny: 20,
    warehouseStorageCny: 8,
    vatRate: 20,
    minMargin: 12,
    notes: "英国需关注 UKCA、VAT、包装责任和英文标签，电子类商品不要沿用欧盟标识后直接上架。"
  }
};

const categoryRisk = {
  electronics: { label: "中高", text: "小家电/电子产品通常涉及 CE/UKCA/FCC、插头标准、电池、说明书和售后安全责任。" },
  toy: { label: "高", text: "玩具类要重点检查年龄标识、小零件警告、EN71/CPSIA、材料安全和测试报告。" },
  cosmetic: { label: "高", text: "美妆个护涉及成分、备案、标签、功效宣称和责任人信息，合规成本可能显著影响利润。" },
  textile: { label: "中", text: "服饰纺织重点看成分标签、洗护标、尺码、EPR、退货率和侵权图案风险。" },
  kitchen: { label: "中", text: "厨房用品重点确认食品接触材料、耐温、材质标识、包装声明和当地检测要求。" }
};

const complianceRules = {
  de: {
    electronics: ["CE/低电压或电磁兼容资料", "RoHS 有害物质限制", "WEEE 电器回收注册", "包装法 LUCID", "欧盟负责人信息", "德文说明书与警示标签"],
    toy: ["CE 玩具安全", "EN71 测试报告", "小零件/年龄警示", "包装法 LUCID", "欧盟负责人信息", "德文标签"],
    cosmetic: ["欧盟化妆品责任人", "CPNP 通报", "PIF 产品信息档案", "成分与功效宣称审核", "德文标签", "包装法 LUCID"],
    textile: ["纤维成分标签", "洗护标识", "EPR/包装责任", "REACH 化学物质风险", "德文或本地化说明"],
    kitchen: ["食品接触材料声明", "LFGB/欧盟食品接触测试", "耐温与材质标识", "包装法 LUCID", "德文使用说明"]
  },
  fr: {
    electronics: ["CE/RoHS 资料", "WEEE/EPR 责任", "包装 EPR", "法语说明书", "欧盟负责人信息"],
    toy: ["CE/EN71 测试", "年龄警示", "小零件风险", "包装 EPR", "法语标签"],
    cosmetic: ["欧盟责任人", "CPNP/PIF", "法语标签", "成分与功效宣称", "包装 EPR"],
    textile: ["法语成分标签", "洗护标", "纺织品 EPR", "REACH 风险", "尺码退货风险"],
    kitchen: ["食品接触材料测试", "法语说明", "材质标识", "包装 EPR", "耐温声明"]
  },
  us: {
    electronics: ["FCC 电磁兼容", "UL/ETL 安全评估", "插头/电池安全", "加州 Prop 65", "英文说明书"],
    toy: ["CPSIA/CPSC 要求", "儿童产品证书 CPC", "第三方实验室测试", "小零件警示", "追踪标签"],
    cosmetic: ["FDA 化妆品标签", "成分合规", "功效宣称审核", "过敏原/警示语", "加州 Prop 65"],
    textile: ["FTC 纤维成分标签", "原产地标识", "燃烧性能风险", "洗护标签", "Prop 65"],
    kitchen: ["FDA 食品接触材料", "材质与耐温声明", "加州 Prop 65", "英文说明", "产品责任风险"]
  },
  uk: {
    electronics: ["UKCA 标识", "RoHS/电气安全", "英国负责人或进口商信息", "英文说明书", "电池/插头标准"],
    toy: ["UKCA 玩具安全", "年龄与小零件警示", "测试报告", "英文标签", "进口商信息"],
    cosmetic: ["英国 SCPN 通报", "英国责任人", "PIF 文件", "英文标签", "功效宣称审核"],
    textile: ["纤维成分标签", "洗护标", "英文标签", "REACH 类风险", "退货尺码风险"],
    kitchen: ["食品接触材料声明", "UKCA/材料安全适用项", "英文说明", "耐温标识", "进口商信息"]
  }
};

const regulatorySignals = {
  de: {
    electronics: ["欧盟产品安全动态", "WEEE/包装法责任", "CE/RoHS 标签资料"],
    toy: ["欧盟 Safety Gate 玩具召回", "EN71/小零件风险", "儿童用品警示"],
    cosmetic: ["欧盟化妆品责任人", "成分与功效宣称", "包装 EPR"],
    textile: ["欧盟 EPR/REACH", "纺织标签", "退货风险"],
    kitchen: ["欧盟食品接触材料", "RASFF 食品安全", "材质标签"]
  },
  fr: {
    electronics: ["法国 EPR", "欧盟电器安全", "法语说明"],
    toy: ["玩具召回", "法语警示标签", "EN71 测试"],
    cosmetic: ["欧盟化妆品通报", "法语标签", "责任人资料"],
    textile: ["法国纺织 EPR", "成分标签", "REACH 风险"],
    kitchen: ["食品接触材料", "RASFF 通报", "包装 EPR"]
  },
  us: {
    electronics: ["美国 CPSC/FCC 动态", "电池和充电器召回", "Prop 65"],
    toy: ["美国 CPSC 玩具召回", "CPSIA/CPC", "儿童用品追踪标签"],
    cosmetic: ["FDA 标签和成分", "Prop 65", "功效宣称"],
    textile: ["FTC 标签", "Prop 65", "原产地标识"],
    kitchen: ["FDA 食品接触材料", "Prop 65", "产品责任风险"]
  },
  uk: {
    electronics: ["英国 OPSS 商品安全", "UKCA", "插头/电气安全"],
    toy: ["英国玩具安全公告", "小零件风险", "UKCA"],
    cosmetic: ["英国 SCPN", "英国责任人", "英文标签"],
    textile: ["英国商品标签", "REACH 类风险", "退货尺码风险"],
    kitchen: ["英国食品接触材料", "OPSS 安全公告", "英文说明"]
  }
};

const fallbackRegulatoryItems = [
  {
    source: "EU Safety Gate",
    category: "产品安全",
    title: "欧盟非食品危险产品预警需要持续关注",
    summary: "玩具、小家电、电子产品、儿童用品等类目应定期查看欧盟 Safety Gate，提前识别召回和禁售风险。",
    publishedAt: "本地示例",
    url: "https://ec.europa.eu/safety-gate/"
  },
  {
    source: "U.S. CPSC",
    category: "召回预警",
    title: "美国消费品召回对 Amazon 卖家影响较大",
    summary: "儿童用品、家具、锂电池、充电器和玩具类产品要重点跟踪 CPSC 召回信息，避免同类风险进入选品池。",
    publishedAt: "本地示例",
    url: "https://www.cpsc.gov/Recalls"
  },
  {
    source: "GOV.UK OPSS",
    category: "英国合规",
    title: "英国商品安全报告可作为选品排雷清单",
    summary: "英国 OPSS 的产品安全提醒会列出风险等级、产品类别和处理措施，适合跨境卖家做上架前风险筛查。",
    publishedAt: "本地示例",
    url: "https://www.gov.uk/product-safety-alerts-reports-recalls"
  }
];

let regulatoryItems = [];
let activeRegulatoryCategory = "all";

const $ = (id) => document.getElementById(id);
const n = (id) => Number($(id).value) || 0;
const money = (value, suffix = "欧") => `${value.toFixed(2)} ${suffix}`;
const percent = (value) => `${value >= 0 ? "+" : ""}${value.toFixed(1)}%`;

function calcMethod(method) {
  const country = countryData[$("country").value];
  const rate = n("eurCny") || 1;
  const saleCny = n("salePrice") * rate;
  const productCost = n("costCny") + n("packCny") + n("complianceCny");
  const variableRate = (n("commission") + n("adRate") + n("returnRate")) / 100;
  const variableCost = saleCny * variableRate;
  const vatCost = saleCny * country.vatRate / 100;
  const logistics = method === "direct"
    ? country.directShipCny
    : country.warehouseShipCny + country.warehouseStorageCny;
  const totalCost = productCost + variableCost + vatCost + logistics;
  const profit = saleCny - totalCost;
  const margin = saleCny ? profit / saleCny * 100 : 0;
  return { country, saleCny, productCost, variableCost, vatCost, logistics, totalCost, profit, margin };
}

function minPriceFor(method) {
  const country = countryData[$("country").value];
  const targetMargin = country.minMargin / 100;
  const rate = n("eurCny") || 1;
  const fixedCost = n("costCny") + n("packCny") + n("complianceCny") + (
    method === "direct"
      ? country.directShipCny
      : country.warehouseShipCny + country.warehouseStorageCny
  );
  const variableRate = (n("commission") + n("adRate") + n("returnRate") + country.vatRate) / 100;
  const denominator = Math.max(1 - variableRate - targetMargin, 0.05);
  return fixedCost / denominator / rate;
}

function getComplianceItems() {
  const country = $("country").value;
  const category = $("category").value;
  return complianceRules[country]?.[category] || [];
}

function getRegulatorySignals() {
  const country = $("country").value;
  const category = $("category").value;
  return regulatorySignals[country]?.[category] || [];
}

function currentReportText() {
  const product = $("productName").value || "这个产品";
  const country = countryData[$("country").value];
  const risk = categoryRisk[$("category").value];
  const direct = calcMethod("direct");
  const warehouse = calcMethod("warehouse");
  const best = warehouse.margin >= direct.margin ? "海外仓" : "直邮";
  const minPrice = minPriceFor(warehouse.margin >= direct.margin ? "warehouse" : "direct");
  const checks = getComplianceItems().slice(0, 6).join("、");
  const signals = getRegulatorySignals().slice(0, 3).join("、");
  return [
    `【菅等跨境测算报告】`,
    `${product}卖${country.name}，直邮${direct.margin < 0 ? "会亏" : "可赚"} ${Math.abs(direct.margin).toFixed(1)}%，海外仓${warehouse.margin < 0 ? "会亏" : "可赚"} ${Math.abs(warehouse.margin).toFixed(1)}%，建议售价至少 ${minPrice.toFixed(1)} ${country.currency}。`,
    `建议履约：${best}`,
    `合规风险：${risk.label}`,
    `合规成本摊销：${money(n("complianceCny"), "CNY")}/件`,
    `上架前必查：${checks}`,
    `近期重点关注：${signals}`,
    `工具：https://trade.jiandengcun.com/`
  ].join("\n");
}

function render() {
  const direct = calcMethod("direct");
  const warehouse = calcMethod("warehouse");
  const best = warehouse.margin >= direct.margin ? "warehouse" : "direct";
  const bestResult = best === "warehouse" ? warehouse : direct;
  const risk = categoryRisk[$("category").value];
  const country = bestResult.country;
  const minPrice = minPriceFor(best);
  const product = $("productName").value || "这个产品";

  $("directMargin").textContent = percent(direct.margin);
  $("directProfit").textContent = `预计单件利润 ${money(direct.profit, "CNY")}，物流 ${money(direct.logistics, "CNY")}`;
  $("warehouseMargin").textContent = percent(warehouse.margin);
  $("warehouseProfit").textContent = `预计单件利润 ${money(warehouse.profit, "CNY")}，履约+仓储 ${money(warehouse.logistics, "CNY")}`;

  document.querySelector("[data-method='direct']").classList.toggle("loss", direct.margin < 0);
  document.querySelector("[data-method='warehouse']").classList.toggle("loss", warehouse.margin < 0);
  document.querySelector("[data-method='direct']").classList.toggle("best", best === "direct");
  document.querySelector("[data-method='warehouse']").classList.toggle("best", best === "warehouse");

  $("bestMethod").textContent = best === "warehouse" ? "海外仓" : "直邮";
  $("minPrice").textContent = money(minPrice, country.currency);
  $("riskLevel").textContent = risk.label;

  $("heroResult").textContent = `${product}卖${country.name}，直邮${direct.margin < 0 ? "会亏" : "可赚"} ${Math.abs(direct.margin).toFixed(1)}%，海外仓${warehouse.margin < 0 ? "会亏" : "可赚"} ${Math.abs(warehouse.margin).toFixed(1)}%，建议售价至少 ${minPrice.toFixed(1)} ${country.currency}。`;

  const cashHint = best === "warehouse"
    ? "海外仓利润更好，但会占库存现金流；建议先用 20-50 单做小批量入仓验证周转。"
    : "直邮更适合先测款，虽然时效弱一些，但能避免首批库存和仓储压力。";
  const priceHint = bestResult.margin < country.minMargin
    ? `当前利润率低于建议底线 ${country.minMargin}%，应提高售价、压低头程/尾程费用，或换更轻小的 SKU。`
    : `当前利润率高于建议底线 ${country.minMargin}%，可以继续评估广告放量和复购空间。`;

  $("aiAdvice").textContent = [
    `经营建议：${cashHint}`,
    `定价判断：${priceHint}`,
    `合规提醒：${country.notes}`,
    `类目风险：${risk.text}`
  ].join("\n");

  const checks = getComplianceItems();
  $("complianceChecklist").innerHTML = `
    <div class="mini-head">
      <strong>商品合规检查表</strong>
      <span>${country.name} · ${risk.label}风险 · 已计入 ${money(n("complianceCny"), "CNY")}/件合规摊销</span>
    </div>
    <ul>
      ${checks.map((item) => `<li>${item}</li>`).join("")}
    </ul>
  `;

  const signals = getRegulatorySignals();
  $("regulatoryMatch").innerHTML = `
    <div class="mini-head">
      <strong>法规联动提醒</strong>
      <span>根据当前国家和类目自动匹配</span>
    </div>
    <p>近期应重点关注：${signals.join("、")}。建议在下单、入仓或投放前，对照法规动态页和供应商资料再确认一次。</p>
  `;
}

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function renderRegulatoryItems(items, meta = {}) {
  const briefDate = document.getElementById("briefDate");
  const briefGrid = document.getElementById("briefGrid");
  const briefNote = document.getElementById("briefNote");
  if (!briefDate || !briefGrid) return;
  regulatoryItems = items;
  const visibleItems = activeRegulatoryCategory === "all"
    ? regulatoryItems
    : regulatoryItems.filter((item) => item.category === activeRegulatoryCategory);
  briefDate.textContent = meta.updatedAt ? `${formatDate(meta.updatedAt)} 更新` : "本地示例";
  briefGrid.innerHTML = (visibleItems.length ? visibleItems : regulatoryItems).slice(0, 3).map((item) => `
    <article class="brief-card">
      <div class="brief-tags">
        <span>${item.category || item.source || "法规"}</span>
        ${item.riskType ? `<span>${item.riskType}</span>` : ""}
      </div>
      <h3>${item.zhTitle || item.title}</h3>
      ${item.zhTitle && item.title ? `<p class="brief-original">${item.title}</p>` : ""}
      <p class="brief-zh">${item.zhSummary || item.summary}</p>
      ${item.sellerAction ? `<p class="brief-action">${item.sellerAction}</p>` : ""}
      <a href="${item.url}" target="_blank" rel="noopener noreferrer">查看原文：${item.source || "来源"} · ${formatDate(item.publishedAt)}</a>
    </article>
  `).join("");
  if (!visibleItems.length && activeRegulatoryCategory !== "all") {
    briefGrid.insertAdjacentHTML("afterbegin", `<div class="brief-empty">当前分类暂无最新公告，先显示全部最新动态。</div>`);
  }
  if (briefNote && meta.note) briefNote.textContent = meta.note;
}

async function loadRegulatoryBriefs() {
  try {
    const response = await fetch("/api/regulatory-news?limit=12", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.items) || data.items.length === 0) throw new Error("empty feed");
    renderRegulatoryItems(data.items, {
      updatedAt: data.updatedAt,
      note: "首页仅展示最新重点动态，完整列表可进入法规动态页查看。"
    });
  } catch {
    renderRegulatoryItems(fallbackRegulatoryItems, {
      note: "当前为本地预览示例；部署后由 /api/regulatory-news 自动返回最新官方公告。"
    });
  }
}

document.querySelectorAll("input, select").forEach((el) => {
  el.addEventListener("input", render);
  el.addEventListener("change", render);
});

document.querySelectorAll("[data-category]").forEach((button) => {
  button.addEventListener("click", () => {
    activeRegulatoryCategory = button.dataset.category;
    document.querySelectorAll("[data-category]").forEach((item) => item.classList.toggle("active", item === button));
    renderRegulatoryItems(regulatoryItems.length ? regulatoryItems : fallbackRegulatoryItems, {
      updatedAt: document.getElementById("briefDate")?.textContent?.replace(" 更新", ""),
      note: document.getElementById("briefNote")?.textContent
    });
  });
});

$("runBtn").addEventListener("click", () => {
  render();
});

$("copyResultBtn").addEventListener("click", async () => {
  const text = currentReportText();
  try {
    await navigator.clipboard.writeText(text);
    $("copyResultBtn").textContent = "已复制";
  } catch {
    window.prompt("复制下面的测算报告", text);
  }
  setTimeout(() => {
    $("copyResultBtn").textContent = "复制报告";
  }, 1600);
});

loadRegulatoryBriefs();
render();
