const STORAGE_KEY = "austin_media_crm_data_v3";
const THEME_KEY = "austin_media_crm_theme";
const GH_CONFIG_KEY = "austin_media_crm_gh_config";

const STAGE_LABELS = {
  lead: "线索 Lead",
  audit: "诊断 Audit",
  proposal: "提案 Proposal",
  onboarding: "接入 Onboarding",
  build: "搭建执行 Build",
  launch: "上线验收 Launch",
  retainer: "月度增长 Retainer",
  paused: "暂停 Paused"
};

const MODEL_LABELS = {
  retainer: { text: "月费型 Retainer", cls: "chip-green" },
  custom: { text: "定制项目 High-Ticket", cls: "chip-primary" },
  internal: { text: "内部资产 Internal", cls: "" }
};

const ACCESS_LABELS = {
  pending: { text: "待申请", cls: "chip-red" },
  requested: { text: "已申请", cls: "chip-amber" },
  granted: { text: "已授权", cls: "chip-green" }
};

const ACCESS_NEXT = {
  pending: "requested",
  requested: "granted",
  granted: "pending"
};

const SOP_TEMPLATES = {
  website: {
    name: "网站开发 (Website / Landing Page)",
    items: [
      { phase: "Audit", title: "完成现状网站 / SEO / 速度审计" },
      { phase: "Proposal", title: "确认 SOW、报价、修改轮数与 50% 首款" },
      { phase: "Access", title: "确认域名 / DNS / CMS 归客户名下并获取管理权限" },
      { phase: "Build", title: "确认 Sitemap、文案与真实门店/团队图片素材" },
      { phase: "Build", title: "开发并完成 Android / iPhone 移动端适配" },
      { phase: "SEO", title: "补齐 Title/Meta、Canonical、Sitemap 与 JSON-LD Schema" },
      { phase: "Tracking", title: "接入 GA4 + GTM 并测试表单/拨号/预约按钮点击" },
      { phase: "Launch", title: "QA 上线验收、提交 Google Search Console、结清尾款" }
    ]
  },
  app: {
    name: "App 开发 (iOS / Android / MVP)",
    items: [
      { phase: "Scope", title: "冻结 MVP 功能清单与 Non-Goals 边界" },
      { phase: "Design", title: "完成可点击原型并由客户签字确认" },
      { phase: "Access", title: "准备 Apple Developer / Google Play / 云后端账号" },
      { phase: "Build", title: "Milestone 1：跑通核心用户链路" },
      { phase: "Build", title: "Milestone 2：完成通知、支付或数据后台" },
      { phase: "QA", title: "TestFlight / Android 内测包真机测试与 Bug 闭环" },
      { phase: "Compliance", title: "完善 Privacy Policy、Data Safety 与免责声明" },
      { phase: "Launch", title: "正式上架并接入崩溃监控与埋点统计" }
    ]
  },
  social: {
    name: "社交媒体 & 本地 SEO 营销",
    items: [
      { phase: "GBP", title: "完善 Google Business Profile 类目、服务、时间与预约链接" },
      { phase: "Social", title: "规范 IG / FB / TikTok Bio、头像与官网外链" },
      { phase: "Event", title: "活动前 7 天发布 Nextdoor / 本地 FB 群预告" },
      { phase: "Funnel", title: "准备活动专属 QR 留资页 + UTM 追踪参数" },
      { phase: "Content", title: "交付极简拍摄脚本，一次活动回收 2 周素材" },
      { phase: "Content", title: "剪辑字幕短视频并做合规审稿（防绝对化疗效/HIPAA）" },
      { phase: "Reviews", title: "布置前台合规 Google 评价 QR 桌牌与诊后 24h 随访" },
      { phase: "Report", title: "输出月度归因报表（流量、来源、预约点击、评价增长）" }
    ]
  },
  "b2b-crm": {
    name: "B2B 定制系统 / CRM 开发",
    items: [
      { phase: "Discovery", title: "完成客户业务层级与痛点调研 (Account/Contact/Project)" },
      { phase: "Proposal", title: "交付 Concept PRD 与 MVP vs Phase 2 边界表" },
      { phase: "Proposal", title: "制作可点击 UI 原型用于决策会议演示" },
      { phase: "Scope", title: "冻结 MVP 功能范围、角色权限并签 SOW (50% 首款)" },
      { phase: "Access", title: "确认云服务账号归客户名下并收集历史表格样本" },
      { phase: "Build", title: "搭建账号体系、数据库 Schema 与 RBAC 权限" },
      { phase: "Build", title: "实现核心漏斗、报价提醒与团队协作日志" },
      { phase: "Launch", title: "团队真机 UAT、数据迁移、上线部署与培训交接" }
    ]
  }
};

let state = {
  tab: "dashboard",
  selectedClientId: null,
  clientFilter: "all",
  trackFilter: "all",
  milestoneTrackFilter: "all",
  taskFilter: "open",
  data: null
};

const $ = (sel) => document.querySelector(sel);

function esc(str = "") {
  return String(str)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function showToast(msg) {
  const el = $("#toast");
  el.textContent = msg;
  el.classList.remove("hidden");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => el.classList.add("hidden"), 2200);
}

function saveLocal() {
  state.data.updatedAt = new Date().toISOString();
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.data));
  updateSyncBadge();
}

const SUN_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`;
const MOON_ICON = `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;

function updateSyncBadge() {
  const cfg = getGhConfig();
  const textEl = $("#syncText");
  if (!textEl) return;
  if (cfg.owner && cfg.repo && cfg.token) {
    textEl.textContent = `${cfg.repo} · synced`;
  } else {
    textEl.textContent = `demo · ${formatDate(state.data?.updatedAt)}`;
  }
}

function formatDate(iso) {
  if (!iso) return "刚刚";
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return `${d.getMonth() + 1}/${d.getDate()} ${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function getClientProgress(client) {
  const list = client.milestones || [];
  if (!list.length) return { done: 0, total: 0, pct: 0 };
  const done = list.filter((m) => m.done).length;
  return { done, total: list.length, pct: Math.round((done / list.length) * 100) };
}

function getClientById(id) {
  return (state.data.clients || []).find((c) => c.id === id);
}

function getGhConfig() {
  try {
    return JSON.parse(localStorage.getItem(GH_CONFIG_KEY) || "{}");
  } catch {
    return {};
  }
}

function setGhConfig(cfg) {
  localStorage.setItem(GH_CONFIG_KEY, JSON.stringify(cfg));
  updateSyncBadge();
}

async function loadInitialData() {
  const cached = localStorage.getItem(STORAGE_KEY);
  if (cached) {
    try {
      state.data = JSON.parse(cached);
      updateSyncBadge();
      return;
    } catch {
      // fall through to seed fetch
    }
  }
  await resetToSeed(false);
}

async function resetToSeed(showMsg = true) {
  try {
    const res = await fetch("./data/clients.json?t=" + Date.now());
    if (!res.ok) throw new Error("fetch failed");
    state.data = await res.json();
    saveLocal();
    if (showMsg) showToast("已重置为初始客户数据");
    render();
  } catch {
    state.data = { version: 1, updatedAt: new Date().toISOString(), clients: [], tasks: [] };
    showToast("未能读取 seed JSON，已创建空白 CRM");
    render();
  }
}

function setTheme(theme) {
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(THEME_KEY, theme);
  $("#themeToggle").innerHTML = theme === "dark" ? SUN_ICON : MOON_ICON;
  $("#themeColorMeta").setAttribute("content", theme === "dark" ? "#08090a" : "#f7f8f8");
}

function render() {
  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === state.tab);
  });

  const main = $("#appMain");
  if (state.tab === "dashboard") main.innerHTML = renderDashboard();
  else if (state.tab === "clients") main.innerHTML = state.selectedClientId ? renderClientDetail(state.selectedClientId) : renderClients();
  else if (state.tab === "tasks") main.innerHTML = renderTasks();
  else if (state.tab === "sop") main.innerHTML = renderSop();
  else if (state.tab === "sync") main.innerHTML = renderSync();

  bindViewEvents();
}

function renderDashboard() {
  const clients = state.data.clients || [];
  const tasks = state.data.tasks || [];
  const openTasks = tasks.filter((t) => t.status !== "done");
  const p0Tasks = openTasks.filter((t) => t.priority === "P0");
  const pendingAccess = clients.reduce((acc, c) => acc + (c.access || []).filter((a) => a.status !== "granted").length, 0);

  return `
    <div class="page-title">业务总览</div>
    <div class="muted">Austin 本地 AI 营销 / 建站 / App 交付进度</div>

    <div class="kpi-grid">
      <div class="kpi-card">
        <div class="kpi-val">${clients.length}</div>
        <div class="kpi-label">客户 / 项目</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-val" style="color: var(--red)">${p0Tasks.length}</div>
        <div class="kpi-label">P0 紧急待办</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-val" style="color: var(--primary)">${openTasks.length}</div>
        <div class="kpi-label">未完成任务</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-val" style="color: var(--amber)">${pendingAccess}</div>
        <div class="kpi-label">待收权限项</div>
      </div>
    </div>

    <div class="section-header">
      <h2>活跃客户进度</h2>
      <button class="btn btn-sm" data-goto-tab="clients">查看全部</button>
    </div>
    ${clients.map((c) => {
      const p = getClientProgress(c);
      const model = MODEL_LABELS[c.businessModel] || MODEL_LABELS.custom;
      return `
        <div class="card card-clickable" data-open-client="${esc(c.id)}">
          <div class="row">
            <div>
              <strong>${esc(c.company)}</strong>
              <div class="muted">${esc(c.name)} · ${esc(c.city || "")}</div>
            </div>
            <span class="chip chip-primary">${esc(STAGE_LABELS[c.stage] || c.stage)}</span>
          </div>
          <div class="row-wrap">
            <span class="chip ${model.cls}">${esc(model.text)}</span>
            ${(c.serviceTypes || []).map((t) => `<span class="chip">${t === "website" ? "🌐 Web" : t === "app" ? "📱 App" : "📣 Social"}</span>`).join("")}
            <span class="chip">进度 ${p.done}/${p.total} (${p.pct}%)</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${p.pct}%"></div></div>
        </div>
      `;
    }).join("")}

    <div class="section-header">
      <h2>接下来最急的事</h2>
      <button class="btn btn-sm" id="addTaskBtn">+ 待办</button>
    </div>
    <div class="card">
      ${openTasks.slice(0, 5).map((t) => {
        const c = getClientById(t.clientId);
        return `
          <div class="check-item">
            <input type="checkbox" data-toggle-task="${esc(t.id)}">
            <div style="flex:1">
              <div class="check-title">${esc(t.title)}</div>
              <div class="check-meta">
                <span class="chip ${t.priority === "P0" ? "chip-red" : t.priority === "P1" ? "chip-amber" : ""}">${esc(t.priority)}</span>
                ${c ? ` · ${esc(c.company)}` : ""} ${t.due ? ` · 截止 ${esc(t.due)}` : ""}
              </div>
            </div>
          </div>
        `;
      }).join("") || `<div class="muted">全部任务已完成，出去喝杯咖啡吧 ☕</div>`}
    </div>
  `;
}

function renderClients() {
  const filters = [
    { key: "all", label: "全部" },
    { key: "proposal", label: "提案中" },
    { key: "onboarding", label: "接入中" },
    { key: "build", label: "搭建中" },
    { key: "retainer", label: "月度增长" },
    { key: "lead", label: "线索" }
  ];
  const tracks = [
    { key: "all", label: "全部轨道" },
    { key: "website", label: "🌐 Web" },
    { key: "app", label: "📱 App/CRM" },
    { key: "social", label: "📣 Social" }
  ];
  const list = (state.data.clients || []).filter((c) => {
    const stageOk = state.clientFilter === "all" || c.stage === state.clientFilter;
    const trackOk = state.trackFilter === "all" || (c.serviceTypes || []).includes(state.trackFilter);
    return stageOk && trackOk;
  });

  return `
    <div class="row">
      <div>
        <div class="page-title">客户列表</div>
        <div class="muted">按漏斗阶段与业务轨道快速筛选</div>
      </div>
      <button class="btn btn-primary btn-sm" id="addClientInlineBtn">+ 新客户</button>
    </div>

    <div class="filter-row">
      ${filters.map((f) => `<button class="filter-pill ${state.clientFilter === f.key ? "active" : ""}" data-client-filter="${f.key}">${f.label}</button>`).join("")}
    </div>
    <div class="filter-row" style="margin-top:-2px">
      ${tracks.map((t) => `<button class="filter-pill ${state.trackFilter === t.key ? "active" : ""}" data-track-filter="${t.key}">${t.label}</button>`).join("")}
    </div>

    ${list.map((c) => {
      const p = getClientProgress(c);
      const pendingAcc = (c.access || []).filter((a) => a.status !== "granted").length;
      const model = MODEL_LABELS[c.businessModel] || MODEL_LABELS.custom;
      return `
        <div class="card card-clickable" data-open-client="${esc(c.id)}">
          <div class="row">
            <div>
              <strong style="font-size:15px">${esc(c.company)}</strong>
              <div class="muted">${esc(c.name)}</div>
            </div>
            <span class="chip chip-primary">${esc(STAGE_LABELS[c.stage] || c.stage)}</span>
          </div>
          <div class="row-wrap">
            <span class="chip ${model.cls}">${esc(model.text)}</span>
            ${(c.tags || []).slice(0, 2).map((tag) => `<span class="chip">${esc(tag)}</span>`).join("")}
            ${pendingAcc ? `<span class="chip chip-amber">待收权限 ${pendingAcc}</span>` : `<span class="chip chip-green">权限齐备</span>`}
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${p.pct}%"></div></div>
          <div class="row" style="margin-top:6px">
            <span class="muted">里程碑 ${p.done}/${p.total}</span>
            <span class="muted">${esc(c.dealValue || "")}</span>
          </div>
        </div>
      `;
    }).join("") || `<div class="card muted">该分类下暂无客户</div>`}
  `;
}

function renderClientDetail(id) {
  const c = getClientById(id);
  if (!c) {
    state.selectedClientId = null;
    return renderClients();
  }
  const p = getClientProgress(c);
  const mapsUrl = c.address ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(c.address)}` : "";

  return `
    <div class="row" style="margin-bottom:10px">
      <button class="btn btn-sm" id="backToClients">← 返回客户</button>
      <select class="select" id="stageSelect" style="width:auto; padding:6px 10px; font-size:12px">
        ${Object.entries(STAGE_LABELS).map(([k, v]) => `<option value="${k}" ${c.stage === k ? "selected" : ""}>${esc(v)}</option>`).join("")}
      </select>
    </div>

    <div class="card">
      <div class="page-title">${esc(c.company)}</div>
      <div class="muted">${esc(c.name)} · ${esc(c.industry || "")}</div>
      <div class="muted" style="margin-top:4px">${esc(c.address || c.city || "")}</div>
      <div class="row-wrap">
        <span class="chip chip-primary">项目 ${esc(c.dealValue || "待定")}</span>
        ${c.retainer ? `<span class="chip chip-green">月费 ${esc(c.retainer)}</span>` : ""}
        ${c.nextFollowUp ? `<span class="chip chip-amber">下次跟进 ${esc(c.nextFollowUp)}</span>` : ""}
      </div>
      <div class="progress-bar" style="margin-top:12px"><div class="progress-fill" style="width:${p.pct}%"></div></div>
      <div class="muted" style="margin-top:4px">总进度：${p.done}/${p.total} (${p.pct}%)</div>
    </div>

    <div class="action-grid">
      ${c.phone ? `<a class="action-tile" href="tel:${esc(c.phone)}"><span>📞</span><span>拨号</span></a>` : `<div class="action-tile muted"><span>📞</span><span>无电话</span></div>`}
      ${c.email ? `<a class="action-tile" href="mailto:${esc(c.email)}"><span>✉️</span><span>邮件</span></a>` : `<div class="action-tile muted"><span>✉️</span><span>无邮箱</span></div>`}
      ${mapsUrl ? `<a class="action-tile" target="_blank" rel="noopener" href="${mapsUrl}"><span>🗺️</span><span>导航</span></a>` : `<div class="action-tile muted"><span>🗺️</span><span>无地址</span></div>`}
      ${c.website ? `<a class="action-tile" target="_blank" rel="noopener" href="${esc(c.website)}"><span>🌐</span><span>网站</span></a>` : `<div class="action-tile muted"><span>🌐</span><span>无网站</span></div>`}
      ${c.bookingUrl ? `<a class="action-tile" target="_blank" rel="noopener" href="${esc(c.bookingUrl)}"><span>📅</span><span>预约</span></a>` : `<div class="action-tile muted"><span>📅</span><span>无预约</span></div>`}
      ${c.reviewUrl ? `<a class="action-tile" target="_blank" rel="noopener" href="${esc(c.reviewUrl)}"><span>⭐</span><span>评价</span></a>` : `<div class="action-tile muted"><span>⭐</span><span>无评价链</span></div>`}
    </div>

    ${c.notes ? `<div class="card"><div style="font-size:12px;font-weight:700;margin-bottom:4px;color:var(--primary)">策略备注 / 注意事项</div><div style="font-size:13px">${esc(c.notes)}</div></div>` : ""}

    <div class="section-header">
      <h2>交付进度 Checklist</h2>
      <button class="btn btn-sm" id="addMilestoneBtn">+ 节点</button>
    </div>
    <div class="filter-row" style="margin-top:-2px">
      ${["all", "website", "app", "social"].map((tk) => `<button class="filter-pill ${state.milestoneTrackFilter === tk ? "active" : ""}" data-ms-filter="${tk}">${tk === "all" ? "全部" : tk === "website" ? "🌐 Web" : tk === "app" ? "📱 App/CRM" : "📣 Social"}</button>`).join("")}
    </div>
    <div class="card">
      ${(c.milestones || []).filter((m) => state.milestoneTrackFilter === "all" || m.track === state.milestoneTrackFilter).map((m) => `
        <div class="check-item">
          <input type="checkbox" data-toggle-milestone="${esc(m.id)}" ${m.done ? "checked" : ""}>
          <div style="flex:1">
            <div class="check-title ${m.done ? "done" : ""}">${esc(m.title)}</div>
            <div class="check-meta">${esc(m.track || "general")} · ${esc(m.phase || "Task")}</div>
          </div>
        </div>
      `).join("") || `<div class="muted">该轨道下暂无里程碑，可从 SOP 模板一键导入</div>`}
    </div>

    <div class="section-header">
      <h2>权限清单（不存密码）</h2>
      <button class="btn btn-sm" id="addAccessBtn">+ 权限</button>
    </div>
    <div class="card">
      ${(c.access || []).map((a) => {
        const meta = ACCESS_LABELS[a.status] || ACCESS_LABELS.pending;
        return `
          <div class="access-row">
            <div>
              <div style="font-size:14px;font-weight:500">${esc(a.label)}</div>
              ${a.note ? `<div class="check-meta">${esc(a.note)}</div>` : ""}
            </div>
            <button class="chip ${meta.cls}" style="cursor:pointer" data-cycle-access="${esc(a.id)}">${meta.text}</button>
          </div>
        `;
      }).join("") || `<div class="muted">暂无权限记录</div>`}
    </div>

    <div class="section-header">
      <h2>沟通 & 跟进日志</h2>
      <button class="btn btn-sm" id="addLogBtn">+ 记录</button>
    </div>
    <div class="card">
      ${(c.logs || []).slice().reverse().map((l) => `
        <div class="log-item">
          <div class="row">
            <span class="chip chip-primary">${esc(l.channel)}</span>
            <span class="muted">${esc(l.date)}</span>
          </div>
          <div style="margin-top:5px;font-size:13px">${esc(l.summary)}</div>
        </div>
      `).join("") || `<div class="muted">还没有沟通记录</div>`}
    </div>
  `;
}

function renderTasks() {
  const tasks = state.data.tasks || [];
  const filtered = tasks.filter((t) => {
    if (state.taskFilter === "open") return t.status !== "done";
    if (state.taskFilter === "p0") return t.status !== "done" && t.priority === "P0";
    if (state.taskFilter === "done") return t.status === "done";
    return true;
  });

  return `
    <div class="row">
      <div>
        <div class="page-title">跨客户待办</div>
        <div class="muted">户外单手点击勾选完成</div>
      </div>
      <button class="btn btn-primary btn-sm" id="addTaskBtn">+ 待办</button>
    </div>

    <div class="filter-row">
      <button class="filter-pill ${state.taskFilter === "open" ? "active" : ""}" data-task-filter="open">未完成</button>
      <button class="filter-pill ${state.taskFilter === "p0" ? "active" : ""}" data-task-filter="p0">仅 P0</button>
      <button class="filter-pill ${state.taskFilter === "done" ? "active" : ""}" data-task-filter="done">已完成</button>
      <button class="filter-pill ${state.taskFilter === "all" ? "active" : ""}" data-task-filter="all">全部</button>
    </div>

    <div class="card">
      ${filtered.map((t) => {
        const c = getClientById(t.clientId);
        return `
          <div class="check-item">
            <input type="checkbox" data-toggle-task="${esc(t.id)}" ${t.status === "done" ? "checked" : ""}>
            <div style="flex:1">
              <div class="check-title ${t.status === "done" ? "done" : ""}">${esc(t.title)}</div>
              <div class="check-meta">
                <span class="chip ${t.priority === "P0" ? "chip-red" : t.priority === "P1" ? "chip-amber" : ""}">${esc(t.priority)}</span>
                ${c ? ` · ${esc(c.company)}` : ""} ${t.due ? ` · 截止 ${esc(t.due)}` : ""}
              </div>
            </div>
            <button class="icon-btn" style="width:30px;height:30px;font-size:12px" data-del-task="${esc(t.id)}" title="删除">✕</button>
          </div>
        `;
      }).join("") || `<div class="muted">当前筛选下没有任务</div>`}
    </div>
  `;
}

function renderSop() {
  const clients = state.data.clients || [];
  return `
    <div class="page-title">标准 Agency 工作流模板</div>
    <div class="muted" style="margin-bottom:12px">Web / App / Social 三套可复用 Checklist，可一键导入给任意客户</div>

    ${Object.entries(SOP_TEMPLATES).map(([key, tpl]) => `
      <div class="card">
        <div class="row">
          <strong>${esc(tpl.name)}</strong>
          <button class="btn btn-sm btn-primary" data-import-sop="${key}">导入到客户</button>
        </div>
        <div style="margin-top:8px">
          ${tpl.items.map((it, idx) => `
            <div style="font-size:13px;padding:5px 0;border-bottom:1px dashed var(--border)">
              <span class="chip">${idx + 1}. ${esc(it.phase)}</span> ${esc(it.title)}
            </div>
          `).join("")}
        </div>
      </div>
    `).join("")}

    <div class="card">
      <strong>对接防踩坑提醒（铁律）</strong>
      <ul style="margin:8px 0 0 18px;padding:0;font-size:13px;color:var(--text-muted)">
        <li>不存客户明文密码，一律让客户通过平台邀请管理员。</li>
        <li>报价单写清修改轮数与不包含项（防 Scope Creep）。</li>
        <li>医疗/健康客户遵守 HIPAA，不做“包治/Guaranteed”承诺，不刷评价。</li>
        <li>固定每周五发送 3 分钟进度简报，明确卡在客户侧的 Blocker。</li>
      </ul>
    </div>
    ${clients.length === 0 ? `<div class="muted">先新增一个客户即可导入模板。</div>` : ""}
  `;
}

function renderSync() {
  const cfg = getGhConfig();
  return `
    <div class="page-title">数据同步与备份</div>
    <div class="muted" style="margin-bottom:12px">Android 户外查看 + 电脑端协作，支持 GitHub Repo 同步</div>

    <div class="card">
      <strong>本地备份（免配置）</strong>
      <div class="muted" style="margin:4px 0 10px">平时修改自动保存在浏览器 localStorage；换设备时导出 JSON 导入即可。</div>
      <div class="row-wrap">
        <button class="btn btn-primary" id="exportJsonBtn">⬇️ 导出 JSON</button>
        <label class="btn" style="cursor:pointer">
          ⬆️ 导入 JSON
          <input type="file" id="importJsonInput" accept="application/json" class="hidden">
        </label>
        <button class="btn btn-danger" id="resetSeedBtn">重置示例数据</button>
      </div>
    </div>

    <div class="card">
      <strong>GitHub 私有数据仓同步（推荐）</strong>
      <div class="muted" style="margin:4px 0 12px">公开仓库仅托管界面代码；真实客户数据存放在你的 <code>Private</code> 仓库（如 <code>austin-media-crm-data</code>），Token 仅保存在本机浏览器。</div>
      <div class="form-group">
        <label>GitHub Owner（用户名）</label>
        <input class="input" id="ghOwner" placeholder="fateocell-glitch" value="${esc(cfg.owner || "fateocell-glitch")}">
      </div>
      <div class="form-group">
        <label>Private Data Repo 名称</label>
        <input class="input" id="ghRepo" placeholder="austin-media-crm-data" value="${esc(cfg.repo || "austin-media-crm-data")}">
      </div>
      <div class="form-group">
        <label>分支 Branch</label>
        <input class="input" id="ghBranch" placeholder="main" value="${esc(cfg.branch || "main")}">
      </div>
      <div class="form-group">
        <label>JSON 文件路径</label>
        <input class="input" id="ghPath" placeholder="clients.json" value="${esc(cfg.path || "clients.json")}">
      </div>
      <div class="form-group">
        <label>Fine-grained PAT (仅授该私有仓 Contents: R/W)</label>
        <input class="input" type="password" id="ghToken" placeholder="github_pat_..." value="${esc(cfg.token || "")}">
      </div>
      <div class="row-wrap">
        <button class="btn btn-primary" id="saveGhCfgBtn">保存配置</button>
        <button class="btn" id="ghPullBtn">拉取 Pull</button>
        <button class="btn" id="ghPushBtn">推送 Push</button>
      </div>
    </div>
  `;
}

function openModal(html) {
  $("#modalContent").innerHTML = html;
  $("#modalBackdrop").classList.remove("hidden");
}

function closeModal() {
  $("#modalBackdrop").classList.add("hidden");
  $("#modalContent").innerHTML = "";
}

function showAddClientModal() {
  openModal(`
    <div class="row" style="margin-bottom:10px">
      <strong>新增客户</strong>
      <button class="icon-btn" id="closeModalBtn">✕</button>
    </div>
    <div class="form-group"><label>公司 / 诊所名称 *</label><input class="input" id="ncCompany" placeholder="例如 Oak Hill Chiro"></div>
    <div class="form-group"><label>联系人姓名 *</label><input class="input" id="ncName" placeholder="例如 Dr. Alex"></div>
    <div class="form-group"><label>城市 / 区域</label><input class="input" id="ncCity" value="Austin, TX"></div>
    <div class="form-group"><label>电话</label><input class="input" id="ncPhone" placeholder="(512) ..."></div>
    <div class="form-group"><label>网站 URL</label><input class="input" id="ncWeb" placeholder="https://..."></div>
    <div class="form-group"><label>预计报价</label><input class="input" id="ncValue" placeholder="$1,200"></div>
    <div class="form-group">
      <label>自动导入标准 SOP 里程碑</label>
      <div class="row-wrap">
        <label class="chip"><input type="checkbox" id="tplWeb" checked> Web 网站</label>
        <label class="chip"><input type="checkbox" id="tplApp"> App 开发</label>
        <label class="chip"><input type="checkbox" id="tplSocial" checked> 社媒 / SEO</label>
      </div>
    </div>
    <button class="btn btn-primary" style="width:100%" id="submitNewClient">创建客户</button>
  `);
  $("#closeModalBtn").onclick = closeModal;
  $("#submitNewClient").onclick = () => {
    const company = $("#ncCompany").value.trim();
    const name = $("#ncName").value.trim();
    if (!company || !name) return showToast("请填写公司和联系人名称");
    const serviceTypes = [];
    const milestones = [];
    if ($("#tplWeb").checked) {
      serviceTypes.push("website");
      SOP_TEMPLATES.website.items.forEach((it, i) => milestones.push({ id: `m-w-${Date.now()}-${i}`, track: "website", phase: it.phase, title: it.title, done: false }));
    }
    if ($("#tplApp").checked) {
      serviceTypes.push("app");
      SOP_TEMPLATES.app.items.forEach((it, i) => milestones.push({ id: `m-a-${Date.now()}-${i}`, track: "app", phase: it.phase, title: it.title, done: false }));
    }
    if ($("#tplSocial").checked) {
      serviceTypes.push("social");
      SOP_TEMPLATES.social.items.forEach((it, i) => milestones.push({ id: `m-s-${Date.now()}-${i}`, track: "social", phase: it.phase, title: it.title, done: false }));
    }
    const newClient = {
      id: "client-" + Date.now(),
      company,
      name,
      industry: "Local Business",
      serviceTypes,
      stage: "lead",
      priority: "medium",
      city: $("#ncCity").value.trim(),
      address: "",
      phone: $("#ncPhone").value.trim(),
      email: "",
      website: $("#ncWeb").value.trim(),
      bookingUrl: "",
      reviewUrl: "",
      dealValue: $("#ncValue").value.trim(),
      retainer: "",
      nextFollowUp: new Date().toISOString().slice(0, 10),
      tags: ["Austin"],
      notes: "",
      access: [
        { id: "acc-1-" + Date.now(), label: "域名 / DNS 权限", status: "pending", note: "" },
        { id: "acc-2-" + Date.now(), label: "Google Business Profile 管理员", status: "pending", note: "" },
        { id: "acc-3-" + Date.now(), label: "GA4 / GTM 权限", status: "pending", note: "" }
      ],
      milestones,
      logs: [{ id: "l-" + Date.now(), date: new Date().toISOString().slice(0, 10), channel: "Create", summary: "在 CRM 新建客户并导入 SOP。" }]
    };
    state.data.clients.unshift(newClient);
    saveLocal();
    closeModal();
    state.tab = "clients";
    state.selectedClientId = newClient.id;
    render();
    showToast("客户已创建");
  };
}

function showAddTaskModal() {
  const clients = state.data.clients || [];
  openModal(`
    <div class="row" style="margin-bottom:10px">
      <strong>新增待办</strong>
      <button class="icon-btn" id="closeModalBtn">✕</button>
    </div>
    <div class="form-group"><label>任务内容 *</label><input class="input" id="ntTitle" placeholder="例如 周五给 Debby 发进度简报"></div>
    <div class="form-group">
      <label>关联客户</label>
      <select class="select" id="ntClient">
        ${clients.map((c) => `<option value="${esc(c.id)}">${esc(c.company)}</option>`).join("")}
      </select>
    </div>
    <div class="form-group">
      <label>优先级</label>
      <select class="select" id="ntPriority">
        <option value="P0">P0 紧急</option>
        <option value="P1" selected>P1 重要</option>
        <option value="P2">P2 常规</option>
      </select>
    </div>
    <div class="form-group"><label>截止日期</label><input class="input" type="date" id="ntDue" value="${new Date().toISOString().slice(0, 10)}"></div>
    <button class="btn btn-primary" style="width:100%" id="submitNewTask">添加任务</button>
  `);
  $("#closeModalBtn").onclick = closeModal;
  $("#submitNewTask").onclick = () => {
    const title = $("#ntTitle").value.trim();
    if (!title) return showToast("请输入任务内容");
    state.data.tasks.unshift({
      id: "t-" + Date.now(),
      clientId: $("#ntClient").value,
      title,
      priority: $("#ntPriority").value,
      status: "todo",
      due: $("#ntDue").value
    });
    saveLocal();
    closeModal();
    render();
    showToast("待办已添加");
  };
}

async function ghApiFetch(cfg, method = "GET", body = null) {
  const url = `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/${cfg.path}?ref=${encodeURIComponent(cfg.branch || "main")}`;
  const headers = {
    Accept: "application/vnd.github+json",
    Authorization: `Bearer ${cfg.token}`
  };
  if (body) headers["Content-Type"] = "application/json";
  const res = await fetch(method === "GET" ? url : url.split("?")[0], {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined
  });
  if (!res.ok) {
    const txt = await res.text();
    throw new Error(`GitHub API ${res.status}: ${txt.slice(0, 120)}`);
  }
  return res.json();
}

function bindViewEvents() {
  document.querySelectorAll("[data-goto-tab]").forEach((b) => {
    b.onclick = () => {
      state.tab = b.dataset.gotoTab;
      state.selectedClientId = null;
      render();
    };
  });

  document.querySelectorAll("[data-open-client]").forEach((el) => {
    el.onclick = () => {
      state.tab = "clients";
      state.selectedClientId = el.dataset.openClient;
      render();
    };
  });

  document.querySelectorAll("[data-client-filter]").forEach((b) => {
    b.onclick = () => {
      state.clientFilter = b.dataset.clientFilter;
      render();
    };
  });

  document.querySelectorAll("[data-track-filter]").forEach((b) => {
    b.onclick = () => {
      state.trackFilter = b.dataset.trackFilter;
      render();
    };
  });

  document.querySelectorAll("[data-ms-filter]").forEach((b) => {
    b.onclick = () => {
      state.milestoneTrackFilter = b.dataset.msFilter;
      render();
    };
  });

  document.querySelectorAll("[data-task-filter]").forEach((b) => {
    b.onclick = () => {
      state.taskFilter = b.dataset.taskFilter;
      render();
    };
  });

  document.querySelectorAll("[data-toggle-task]").forEach((cb) => {
    cb.onchange = () => {
      const t = (state.data.tasks || []).find((x) => x.id === cb.dataset.toggleTask);
      if (t) {
        t.status = cb.checked ? "done" : "todo";
        saveLocal();
        render();
      }
    };
  });

  document.querySelectorAll("[data-del-task]").forEach((btn) => {
    btn.onclick = () => {
      state.data.tasks = (state.data.tasks || []).filter((x) => x.id !== btn.dataset.delTask);
      saveLocal();
      render();
      showToast("已删除任务");
    };
  });

  const backBtn = $("#backToClients");
  if (backBtn) backBtn.onclick = () => { state.selectedClientId = null; render(); };

  const addClientInline = $("#addClientInlineBtn");
  if (addClientInline) addClientInline.onclick = showAddClientModal;

  const addTaskBtn = $("#addTaskBtn");
  if (addTaskBtn) addTaskBtn.onclick = showAddTaskModal;

  const stageSelect = $("#stageSelect");
  if (stageSelect) {
    stageSelect.onchange = () => {
      const c = getClientById(state.selectedClientId);
      if (c) {
        c.stage = stageSelect.value;
        saveLocal();
        showToast("已更新阶段");
      }
    };
  }

  document.querySelectorAll("[data-toggle-milestone]").forEach((cb) => {
    cb.onchange = () => {
      const c = getClientById(state.selectedClientId);
      const m = c?.milestones?.find((x) => x.id === cb.dataset.toggleMilestone);
      if (m) {
        m.done = cb.checked;
        saveLocal();
        render();
      }
    };
  });

  document.querySelectorAll("[data-cycle-access]").forEach((btn) => {
    btn.onclick = () => {
      const c = getClientById(state.selectedClientId);
      const a = c?.access?.find((x) => x.id === btn.dataset.cycleAccess);
      if (a) {
        a.status = ACCESS_NEXT[a.status] || "pending";
        saveLocal();
        render();
      }
    };
  });

  const addMilestoneBtn = $("#addMilestoneBtn");
  if (addMilestoneBtn) {
    addMilestoneBtn.onclick = () => {
      openModal(`
        <div class="row" style="margin-bottom:10px"><strong>新增交付节点</strong><button class="icon-btn" id="closeModalBtn">✕</button></div>
        <div class="form-group"><label>节点名称 *</label><input class="input" id="nmTitle"></div>
        <div class="form-group"><label>所属轨道</label><select class="select" id="nmTrack"><option value="website">website</option><option value="app">app</option><option value="social">social</option></select></div>
        <div class="form-group"><label>阶段标签</label><input class="input" id="nmPhase" value="Build"></div>
        <button class="btn btn-primary" style="width:100%" id="submitNm">添加节点</button>
      `);
      $("#closeModalBtn").onclick = closeModal;
      $("#submitNm").onclick = () => {
        const title = $("#nmTitle").value.trim();
        if (!title) return;
        const c = getClientById(state.selectedClientId);
        c.milestones.push({ id: "m-" + Date.now(), track: $("#nmTrack").value, phase: $("#nmPhase").value.trim() || "Build", title, done: false });
        saveLocal();
        closeModal();
        render();
      };
    };
  }

  const addAccessBtn = $("#addAccessBtn");
  if (addAccessBtn) {
    addAccessBtn.onclick = () => {
      openModal(`
        <div class="row" style="margin-bottom:10px"><strong>新增权限项（勿填密码）</strong><button class="icon-btn" id="closeModalBtn">✕</button></div>
        <div class="form-group"><label>权限名称 *</label><input class="input" id="naLabel" placeholder="例如 Meta Business Portfolio"></div>
        <div class="form-group"><label>备注</label><input class="input" id="naNote" placeholder="用途或授权方式"></div>
        <button class="btn btn-primary" style="width:100%" id="submitNa">添加</button>
      `);
      $("#closeModalBtn").onclick = closeModal;
      $("#submitNa").onclick = () => {
        const label = $("#naLabel").value.trim();
        if (!label) return;
        const c = getClientById(state.selectedClientId);
        c.access.push({ id: "acc-" + Date.now(), label, status: "pending", note: $("#naNote").value.trim() });
        saveLocal();
        closeModal();
        render();
      };
    };
  }

  const addLogBtn = $("#addLogBtn");
  if (addLogBtn) {
    addLogBtn.onclick = () => {
      openModal(`
        <div class="row" style="margin-bottom:10px"><strong>新增沟通记录</strong><button class="icon-btn" id="closeModalBtn">✕</button></div>
        <div class="form-group"><label>渠道</label><select class="select" id="nlChannel"><option>WeChat</option><option>Call</option><option>In-Person</option><option>Email</option><option>Audit</option><option>Strategy</option></select></div>
        <div class="form-group"><label>摘要 *</label><textarea class="textarea" id="nlSummary" placeholder="记录沟通结论与下一步 Action"></textarea></div>
        <button class="btn btn-primary" style="width:100%" id="submitNl">保存记录</button>
      `);
      $("#closeModalBtn").onclick = closeModal;
      $("#submitNl").onclick = () => {
        const summary = $("#nlSummary").value.trim();
        if (!summary) return;
        const c = getClientById(state.selectedClientId);
        c.logs.push({ id: "log-" + Date.now(), date: new Date().toISOString().slice(0, 10), channel: $("#nlChannel").value, summary });
        saveLocal();
        closeModal();
        render();
      };
    };
  }

  document.querySelectorAll("[data-import-sop]").forEach((btn) => {
    btn.onclick = () => {
      const clients = state.data.clients || [];
      if (!clients.length) return showToast("请先新增一个客户");
      const key = btn.dataset.importSop;
      const tpl = SOP_TEMPLATES[key];
      openModal(`
        <div class="row" style="margin-bottom:10px"><strong>导入 ${esc(tpl.name)}</strong><button class="icon-btn" id="closeModalBtn">✕</button></div>
        <div class="form-group"><label>选择目标客户</label>
          <select class="select" id="impClient">${clients.map((c) => `<option value="${esc(c.id)}">${esc(c.company)}</option>`).join("")}</select>
        </div>
        <button class="btn btn-primary" style="width:100%" id="confirmImp">确认导入 ${tpl.items.length} 个节点</button>
      `);
      $("#closeModalBtn").onclick = closeModal;
      $("#confirmImp").onclick = () => {
        const c = getClientById($("#impClient").value);
        tpl.items.forEach((it, i) => {
          c.milestones.push({ id: `imp-${key}-${Date.now()}-${i}`, track: key, phase: it.phase, title: it.title, done: false });
        });
        saveLocal();
        closeModal();
        showToast(`已导入到 ${c.company}`);
      };
    };
  });

  const exportBtn = $("#exportJsonBtn");
  if (exportBtn) {
    exportBtn.onclick = () => {
      const blob = new Blob([JSON.stringify(state.data, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `austin-media-crm-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      showToast("已导出 JSON 备份");
    };
  }

  const importInput = $("#importJsonInput");
  if (importInput) {
    importInput.onchange = async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const parsed = JSON.parse(await file.text());
        if (!Array.isArray(parsed.clients)) throw new Error("invalid schema");
        state.data = parsed;
        saveLocal();
        render();
        showToast("JSON 导入成功");
      } catch {
        showToast("文件格式不对，导入失败");
      }
    };
  }

  const resetBtn = $("#resetSeedBtn");
  if (resetBtn) {
    resetBtn.onclick = () => {
      if (confirm("确定重置为仓库初始数据吗？当前未导出修改会被覆盖。")) resetToSeed(true);
    };
  }

  const saveGhCfgBtn = $("#saveGhCfgBtn");
  if (saveGhCfgBtn) {
    saveGhCfgBtn.onclick = () => {
      setGhConfig({
        owner: $("#ghOwner").value.trim(),
        repo: $("#ghRepo").value.trim(),
        branch: $("#ghBranch").value.trim() || "main",
        path: $("#ghPath").value.trim() || "crm/data/clients.json",
        token: $("#ghToken").value.trim()
      });
      showToast("GitHub 同步配置已保存至本机");
    };
  }

  const ghPullBtn = $("#ghPullBtn");
  if (ghPullBtn) {
    ghPullBtn.onclick = async () => {
      const cfg = getGhConfig();
      if (!cfg.owner || !cfg.repo || !cfg.token) return showToast("请先填写并保存 GitHub 配置");
      try {
        const res = await ghApiFetch(cfg, "GET");
        const decoded = decodeURIComponent(escape(atob(res.content.replace(/\s/g, "")))).replace(/^\uFEFF/, "");
        state.data = JSON.parse(decoded);
        saveLocal();
        render();
        showToast("已从 GitHub 拉取最新数据");
      } catch (err) {
        showToast(err.message);
      }
    };
  }

  const ghPushBtn = $("#ghPushBtn");
  if (ghPushBtn) {
    ghPushBtn.onclick = async () => {
      const cfg = getGhConfig();
      if (!cfg.owner || !cfg.repo || !cfg.token) return showToast("请先填写并保存 GitHub 配置");
      try {
        let sha = undefined;
        try {
          const existing = await ghApiFetch(cfg, "GET");
          sha = existing.sha;
        } catch {
          // file may not exist yet
        }
        const contentB64 = btoa(unescape(encodeURIComponent(JSON.stringify(state.data, null, 2))));
        await ghApiFetch(cfg, "PUT", {
          message: `chore(crm): sync data ${new Date().toISOString()}`,
          content: contentB64,
          branch: cfg.branch || "main",
          sha
        });
        showToast("已成功推送到 GitHub");
      } catch (err) {
        showToast(err.message);
      }
    };
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const savedTheme = localStorage.getItem(THEME_KEY) || "dark";
  setTheme(savedTheme);

  $("#themeToggle").onclick = () => {
    const cur = document.documentElement.getAttribute("data-theme") || "dark";
    setTheme(cur === "dark" ? "light" : "dark");
  };

  $("#quickAddBtn").onclick = showAddClientModal;

  $("#modalBackdrop").onclick = (e) => {
    if (e.target === $("#modalBackdrop")) closeModal();
  };

  document.querySelectorAll(".nav-item").forEach((btn) => {
    btn.onclick = () => {
      state.tab = btn.dataset.tab;
      state.selectedClientId = null;
      render();
    };
  });

  await loadInitialData();
  render();
});
