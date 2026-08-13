const fallbackRegulatoryItems = [
  {
    source: "EU Safety Gate",
    category: "欧盟产品安全",
    zhTitle: "欧盟预警：非食品危险产品需持续关注",
    title: "EU Safety Gate publishes alerts for dangerous non-food products",
    zhSummary: "玩具、小家电、电子产品、儿童用品等类目应定期查看欧盟 Safety Gate，提前识别召回和禁售风险。",
    sellerAction: "商家动作：把同类召回原因加入选品排查清单，重点检查认证、标签、说明书和供应商测试报告。",
    riskType: "产品安全",
    publishedAt: "本地示例",
    url: "https://ec.europa.eu/safety-gate/"
  }
];

let watchItems = [];
let activeCategory = "all";

function formatDate(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function renderWatch(items, meta = {}) {
  const grid = document.getElementById("watchGrid");
  const date = document.getElementById("watchDate");
  const note = document.getElementById("watchNote");
  if (!grid || !date) return;
  watchItems = items;
  const visible = activeCategory === "all" ? watchItems : watchItems.filter((item) => item.category === activeCategory);
  date.textContent = meta.updatedAt ? `${formatDate(meta.updatedAt)} 更新` : "本地示例";
  grid.innerHTML = (visible.length ? visible : watchItems).map((item) => `
    <article class="brief-card">
      <div class="brief-tags">
        <span>${item.category || item.source || "法规"}</span>
        ${item.riskType ? `<span>${item.riskType}</span>` : ""}
      </div>
      <h3>${item.zhTitle || item.title}</h3>
      ${item.zhTitle && item.title ? `<p class="brief-original">${item.title}</p>` : ""}
      <p class="brief-zh">${item.zhSummary || item.summary || ""}</p>
      ${item.sellerAction ? `<p class="brief-action">${item.sellerAction}</p>` : ""}
      <a href="${item.url}" target="_blank" rel="noopener noreferrer">查看原文：${item.source || "来源"} · ${formatDate(item.publishedAt)}</a>
    </article>
  `).join("");
  if (!visible.length && activeCategory !== "all") {
    grid.insertAdjacentHTML("afterbegin", `<div class="brief-empty">当前分类暂无最新公告，先显示全部最新动态。</div>`);
  }
  if (note && meta.note) note.textContent = meta.note;
}

async function loadWatch() {
  try {
    const response = await fetch("/api/regulatory-news?limit=30", { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.items) || data.items.length === 0) throw new Error("empty feed");
    renderWatch(data.items, {
      updatedAt: data.updatedAt,
      note: "数据由后端自动拉取官方公告源并缓存；原文链接用于核对法规细节。"
    });
  } catch {
    renderWatch(fallbackRegulatoryItems, {
      note: "当前为本地预览示例；部署后由 /api/regulatory-news 自动返回最新官方公告。"
    });
  }
}

document.querySelectorAll("[data-category]").forEach((button) => {
  button.addEventListener("click", () => {
    activeCategory = button.dataset.category;
    document.querySelectorAll("[data-category]").forEach((item) => item.classList.toggle("active", item === button));
    renderWatch(watchItems.length ? watchItems : fallbackRegulatoryItems, {
      updatedAt: document.getElementById("watchDate")?.textContent?.replace(" 更新", ""),
      note: document.getElementById("watchNote")?.textContent
    });
  });
});

loadWatch();
