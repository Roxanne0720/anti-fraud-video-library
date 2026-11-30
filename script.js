const VIDEO_DATA = JSON.parse(document.getElementById("video-data").textContent);
const $ = id => document.getElementById(id);
const esc = value => String(value ?? "").replace(/[&<>"']/g, char => ({
  "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
}[char]));
const unique = values => [...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,"zh-CN"));

const allTypes = unique(VIDEO_DATA.flatMap(v => v.fraudTypes));
const allRisks = unique(VIDEO_DATA.flatMap(v => v.riskTags));
const allPerspectives = unique(VIDEO_DATA.map(v => v.perspective));
const allFormats = unique(VIDEO_DATA.map(v => v.format));

function populate(id, values) {
  const select = $(id);
  values.forEach(value => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
}
populate("type-filter", allTypes);
populate("perspective-filter", allPerspectives);
populate("risk-filter", allRisks);
populate("format-filter", allFormats);

$("stat-total").textContent = VIDEO_DATA.length;
$("stat-perspective").textContent = allPerspectives.length;
$("stat-types").textContent = allTypes.length;
$("stat-links").textContent = VIDEO_DATA.filter(v => v.sourceUrl).length;

function matches(v) {
  const q = $("search").value.trim().toLocaleLowerCase();
  const type = $("type-filter").value;
  const perspective = $("perspective-filter").value;
  const risk = $("risk-filter").value;
  const format = $("format-filter").value;
  const searchable = [
    v.title, v.fraudTypeRaw, v.perspective, v.riskRaw, v.publisher, v.description, v.format, v.id
  ].join(" ").toLocaleLowerCase();

  return (!q || searchable.includes(q))
    && (!type || v.fraudTypes.includes(type))
    && (!perspective || v.perspective === perspective)
    && (!risk || v.riskTags.includes(risk))
    && (!format || v.format === format);
}
function tone(v) {
  if (v.perspective === "诈骗者") return "tone-rose";
  if (v.perspective === "旁观者") return "tone-blue";
  if (v.perspective === "多视角") return "tone-taupe";
  return "tone-olive";
}
function cardIcon(v) {
  if (v.fraudTypes.some(x => x.includes("刷单"))) return "◇";
  if (v.fraudTypes.some(x => x.includes("公检法"))) return "§";
  if (v.fraudTypes.some(x => x.includes("投资"))) return "◌";
  return "✳";
}
function tagClass(i) { return ["","blue","rose","taupe"][i % 4]; }

function render() {
  const filtered = VIDEO_DATA.filter(matches).sort((a,b) => (Number(a.id)||0) - (Number(b.id)||0));
  $("result-count").textContent = `显示 ${filtered.length} 条 / 共 ${VIDEO_DATA.length} 条视频素材`;
  if (!filtered.length) {
    $("cards").innerHTML = '<div class="empty"><strong>没有找到符合条件的视频</strong>请尝试更换关键词或重置筛选条件。</div>';
    return;
  }
  $("cards").innerHTML = filtered.map(v => {
    const types = v.fraudTypes.slice(0,2).map((x,i)=>`<span class="tag ${tagClass(i)}">${esc(x)}</span>`).join("");
    const risks = v.riskTags.slice(0,3).map((x,i)=>`<span class="tag ${tagClass(i+1)}">${esc(x)}</span>`).join("");
    const status = v.sourceUrl
      ? '<span class="status">● 已补充来源链接</span>'
      : '<span class="status pending">● 来源待核实</span>';
    return `<article class="card">
      <div class="cover ${tone(v)}">
        <span class="id">编号 ${esc(v.id || "未编号")}</span>
        <span class="perspective">${esc(v.perspective || "视角待标注")}</span>
        <span class="cover-icon" aria-hidden="true">${cardIcon(v)}</span>
      </div>
      <div class="cardbody">
        <h3>${esc(v.title)}</h3>
        <div class="meta">${esc(v.publisher || "发布机构未填写")} · ${esc(v.format || "表现形式未填写")}</div>
        <div class="tags">${types}</div>
        <div class="tags">${risks}</div>
        <div class="desc">${esc(v.description || "暂无视频简介。")}</div>
        <div class="cardfoot">${status}<button class="detail" data-id="${esc(v.id)}">查看详情</button></div>
      </div>
    </article>`;
  }).join("");
  $("cards").querySelectorAll("[data-id]").forEach(btn => btn.addEventListener("click", () => openDetails(btn.dataset.id)));
}
function row(label, value) {
  if (!value) return "";
  return `<div class="detailrow"><div class="label">${esc(label)}</div><div class="value">${esc(value)}</div></div>`;
}
function openDetails(id) {
  const v = VIDEO_DATA.find(item => String(item.id) === String(id));
  if (!v) return;
  $("modal-id").textContent = `素材编号 ${v.id || "未编号"}`;
  $("modal-title").textContent = v.title;
  let body = "";
  body += row("诈骗类型", v.fraudTypeRaw);
  body += row("叙事视角", v.perspective);
  body += row("风险知识点", v.riskRaw);
  body += row("视频简介", v.description);
  body += row("视频表现形式", v.format);
  body += row("发布机构", v.publisher);
  body += row("来源状态", v.sourceStatus);
  if (v.sourceUrl) {
    body += `<a class="source-link" href="${esc(v.sourceUrl)}" target="_blank" rel="noopener noreferrer">打开原始视频来源 ↗</a>
      <div class="muted-note">该链接已补充到新版表格，格式为 HTTP/HTTPS；是否仍可播放请以原平台页面为准。</div>`;
  } else if (v.sourceUrlRaw) {
    body += `<div class="muted-note">原表链接：${esc(v.sourceUrlRaw)}<br>该字段暂未识别为标准网页网址，请项目组复核。</div>`;
  } else {
    body += '<div class="muted-note">尚未填写来源链接。</div>';
  }
  $("modal-body").innerHTML = body;
  $("modal").classList.add("open");
  $("close-modal").focus();
}
function closeDetails() { $("modal").classList.remove("open"); }

["search","type-filter","perspective-filter","risk-filter","format-filter"].forEach(id => {
  $(id).addEventListener(id === "search" ? "input" : "change", render);
});
$("reset").addEventListener("click", () => {
  $("search").value = "";
  ["type-filter","perspective-filter","risk-filter","format-filter"].forEach(id => $(id).value = "");
  render();
});
$("close-modal").addEventListener("click", closeDetails);
$("modal").addEventListener("click", e => { if (e.target === $("modal")) closeDetails(); });
document.addEventListener("keydown", e => { if (e.key === "Escape") closeDetails(); });
render();
