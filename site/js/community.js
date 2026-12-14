import { $, $$, element, lang, number, ready, t } from "/js/shared.js";

let pollState = null;
let pollLangFilter = "all";
let selectedIds = new Set();
let voteBusy = false;

let reqState = { items: [] };
let reqLangFilter = "all";
let reqSort = "top";
let reqBusy = false;

function formatStatus(status) {
  if (status === "queued") return t("community.statusQueued", {}, "Queued");
  if (status === "published") return t("community.statusPublished", {}, "Published");
  return t("community.statusOpen", {}, "Open");
}

function createTopicIcon(id, variant) {
  const img = document.createElement("img");
  img.src = "/assets/topics/" + encodeURIComponent(id) + ".png";
  img.alt = "";
  img.loading = "lazy";
  img.decoding = "async";
  img.setAttribute("aria-hidden", "true");
  if (variant === "chart") {
    img.className = "chart-icon";
    img.width = 26;
    img.height = 26;
    return img;
  }
  img.className = "topic-icon";
  img.width = 52;
  img.height = 52;
  const wrap = element("span", "topic-icon-wrap");
  wrap.setAttribute("aria-hidden", "true");
  wrap.append(img);
  return wrap;
}

function setBanner(node, message, tone = "") {
  if (!node) return;
  node.textContent = message;
  node.hidden = !message;
  node.classList.remove("is-ok", "is-err");
  if (tone === "ok") node.classList.add("is-ok");
  if (tone === "err") node.classList.add("is-err");
}

function renderStats() {
  const totalVotesNode = $("#comm-total-votes");
  const totalVotersNode = $("#comm-total-voters");
  const totalReqNode = $("#comm-total-requests");
  if (totalVotesNode && pollState) totalVotesNode.textContent = number(pollState.totalVotes || 0);
  if (totalVotersNode && pollState) totalVotersNode.textContent = number(pollState.totalVoters || 0);
  if (totalReqNode && reqState) totalReqNode.textContent = number((reqState.items || []).length);
}

function renderChart() {
  const list = $("#poll-chart-list");
  if (!list || !pollState) return;
  const options = pollState.options || [];
  const maxVotes = Math.max(1, ...options.map((o) => o.votes || 0));
  const nodes = options.map((opt, idx) => {
    const row = element("div", "chart-row");
    const meta = element("div", "chart-row-meta");
    const nameWrap = element("span", "chart-row-name");
    nameWrap.append(
      element("span", "chart-rank", String(idx + 1)),
      createTopicIcon(opt.id, "chart"),
      element("span", "chart-label-text", t("poll.opt." + opt.id + ".label", {}, opt.id))
    );
    const nums = element(
      "span",
      "chart-row-nums",
      number(opt.votes || 0) + " (" + String(opt.percent || 0) + "%)"
    );
    meta.append(nameWrap, nums);
    const track = element("div", "chart-track");
    const fill = element("div", "chart-fill");
    const widthPct = opt.votes > 0 ? Math.max(4, Math.round((opt.votes / maxVotes) * 100)) : 0;
    fill.style.width = widthPct + "%";
    track.append(fill);
    row.append(meta, track);
    return row;
  });
  list.replaceChildren(...nodes);
}

function renderTopicCards() {
  const grid = $("#poll-topic-grid");
  const counter = $("#vote-counter");
  const submitBtn = $("#vote-submit");
  if (!grid || !pollState) return;

  const sortedByOrder = [...(pollState.options || [])].sort((a, b) => a.sortOrder - b.sortOrder);
  const cards = sortedByOrder.map((opt) => {
    const picked = selectedIds.has(opt.id);
    const btn = element("button", "topic-card");
    btn.type = "button";
    btn.dataset.optionId = opt.id;
    btn.setAttribute("aria-pressed", String(picked));

    const main = element("span", "topic-card-main");
    main.append(createTopicIcon(opt.id, "card"));
    const copy = element("span", "topic-copy");
    copy.append(
      element("span", "topic-title", t("poll.opt." + opt.id + ".label", {}, opt.id)),
      element("span", "topic-desc", t("poll.opt." + opt.id + ".desc", {}, ""))
    );
    main.append(copy);

    const badge = element("span", "topic-badge");
    badge.append(
      element("span", "", number(opt.votes || 0)),
      element("span", "topic-check", picked ? "✓" : "")
    );
    btn.append(main, badge);
    return btn;
  });
  grid.replaceChildren(...cards);

  if (counter) {
    counter.textContent = t("community.selectedCount", { count: selectedIds.size }, selectedIds.size + " / 3 selected");
  }
  if (submitBtn) {
    submitBtn.disabled = voteBusy || selectedIds.size < 1 || selectedIds.size > 3;
    const hasVoted = Array.isArray(pollState.myVotes) && pollState.myVotes.length > 0;
    submitBtn.textContent = t(
      voteBusy ? "community.voting" : hasVoted ? "community.updateVote" : "community.castVote",
      {},
      hasVoted ? "Update votes" : "Cast votes"
    );
  }
}

function renderRequests() {
  const list = $("#req-list");
  if (!list) return;
  const items = reqState.items || [];
  if (!items.length) {
    list.replaceChildren(element("p", "muted", t("community.noRequests", {}, "No custom topic requests yet. Be the first!")));
    return;
  }
  const nodes = items.map((item) => {
    const card = element("article", "req-card");
    const upBtn = element("button", "upvote-btn");
    upBtn.type = "button";
    upBtn.dataset.suggestionId = String(item.id);
    upBtn.setAttribute("aria-pressed", String(Boolean(item.upvotedByMe)));
    upBtn.append(element("span", "", "▲"), element("span", "", number(item.upvotes ?? 0)));

    const body = element("div", "req-body");
    const head = element("div", "req-head");
    head.append(
      element("span", "req-title", item.title),
      element("span", "req-tag", (item.lang || "en").toUpperCase()),
      element("span", "req-status", formatStatus(item.status))
    );
    body.append(head);
    if (item.details) body.append(element("p", "req-details", item.details));
    const dateLabel = item.createdAt ? item.createdAt.slice(0, 10) : "";
    const byLine = [item.authorName || t("community.anon", {}, "Community member"), dateLabel].filter(Boolean).join(" · ");
    body.append(element("p", "req-meta", byLine));
    card.append(upBtn, body);
    return card;
  });
  list.replaceChildren(...nodes);
}

function renderAll() {
  renderStats();
  renderChart();
  renderTopicCards();
  renderRequests();
}

async function fetchPoll() {
  try {
    const res = await fetch("/api/community/poll?lang=" + encodeURIComponent(pollLangFilter), { cache: "no-store" });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error("poll_failed");
    const firstLoad = !pollState;
    pollState = data;
    if (firstLoad && Array.isArray(data.myVotes) && data.myVotes.length) {
      selectedIds = new Set(data.myVotes);
    }
    renderAll();
  } catch {
    setBanner($("#vote-status"), t("ui.unavailable", {}, "Data is currently unavailable."), "err");
  }
}

async function fetchSuggestions() {
  try {
    const qs = new URLSearchParams({ lang: reqLangFilter, sort: reqSort }).toString();
    const res = await fetch("/api/community/suggestions?" + qs, { cache: "no-store" });
    const data = await res.json();
    if (!res.ok || !data.ok) throw new Error("suggestions_failed");
    reqState = data;
    renderStats();
    renderRequests();
  } catch {
    const list = $("#req-list");
    if (list) list.replaceChildren(element("p", "muted", t("ui.unavailable", {}, "Data is currently unavailable.")));
  }
}

$("#poll-topic-grid")?.addEventListener("click", (event) => {
  const card = event.target.closest("[data-option-id]");
  if (!card || voteBusy) return;
  const id = card.dataset.optionId;
  if (selectedIds.has(id)) {
    selectedIds.delete(id);
    setBanner($("#vote-status"), "");
  } else if (selectedIds.size >= 3) {
    setBanner($("#vote-status"), t("community.maxThree", {}, "You can select up to 3 topics."), "err");
    return;
  } else {
    selectedIds.add(id);
    setBanner($("#vote-status"), "");
  }
  renderTopicCards();
});

if (
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  const topicGrid = $("#poll-topic-grid");
  topicGrid?.addEventListener("pointermove", (event) => {
    const card = event.target.closest(".topic-card");
    if (!card) return;
    const rect = card.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dx = Math.max(-0.5, Math.min(0.5, (event.clientX - rect.left) / rect.width - 0.5));
    const dy = Math.max(-0.5, Math.min(0.5, (event.clientY - rect.top) / rect.height - 0.5));
    card.style.setProperty("--ix", (dx * 10).toFixed(2) + "px");
    card.style.setProperty("--iy", (dy * 8).toFixed(2) + "px");
    card.style.setProperty("--irot", (dx * 14).toFixed(2) + "deg");
  });
  topicGrid?.addEventListener("pointerout", (event) => {
    const card = event.target.closest(".topic-card");
    if (!card || (event.relatedTarget && card.contains(event.relatedTarget))) return;
    card.style.removeProperty("--ix");
    card.style.removeProperty("--iy");
    card.style.removeProperty("--irot");
  });
}

$("#poll-lang-filters")?.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-filter]");
  if (!btn) return;
  pollLangFilter = btn.dataset.filter || "all";
  $$("#poll-lang-filters [data-filter]").forEach((node) => node.setAttribute("aria-pressed", String(node === btn)));
  fetchPoll();
});

$("#vote-submit")?.addEventListener("click", async () => {
  if (voteBusy || selectedIds.size < 1 || selectedIds.size > 3) return;
  voteBusy = true;
  renderTopicCards();
  try {
    const res = await fetch("/api/community/vote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        optionIds: [...selectedIds],
        lang: lang(),
        langFilter: pollLangFilter
      })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      const msgKey = res.status === 429 ? "community.rateLimited" : "community.voteError";
      setBanner($("#vote-status"), t(msgKey, {}, "Could not save your vote right now."), "err");
    } else {
      pollState = data;
      setBanner($("#vote-status"), t("community.voteSaved", {}, "Your votes are saved and live in the chart."), "ok");
      renderAll();
    }
  } catch {
    setBanner($("#vote-status"), t("community.voteError", {}, "Could not save your vote right now."), "err");
  } finally {
    voteBusy = false;
    renderTopicCards();
  }
});

$("#req-lang-filters")?.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-filter]");
  if (!btn) return;
  reqLangFilter = btn.dataset.filter || "all";
  $$("#req-lang-filters [data-filter]").forEach((node) => node.setAttribute("aria-pressed", String(node === btn)));
  fetchSuggestions();
});

$("#req-sort-filters")?.addEventListener("click", (event) => {
  const btn = event.target.closest("[data-sort]");
  if (!btn) return;
  reqSort = btn.dataset.sort === "new" ? "new" : "top";
  $$("#req-sort-filters [data-sort]").forEach((node) => node.setAttribute("aria-pressed", String(node === btn)));
  fetchSuggestions();
});

$("#req-form")?.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (reqBusy) return;
  const form = event.currentTarget;
  const fd = new FormData(form);
  const title = String(fd.get("title") || "").trim();
  const details = String(fd.get("details") || "").trim();
  const name = String(fd.get("name") || "").trim();
  const website = String(fd.get("website") || "");

  if (!website && title.length < 4) {
    setBanner($("#req-status"), t("community.reqInvalid", {}, "Topic title needs at least 4 characters."), "err");
    return;
  }
  reqBusy = true;
  const submitBtn = $("#req-submit");
  if (submitBtn) submitBtn.disabled = true;
  try {
    const res = await fetch("/api/community/suggestions", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, details, name, website, lang: lang() })
    });
    const data = await res.json();
    if (!res.ok || !data.ok) {
      let key = "community.reqError";
      if (res.status === 409) key = "community.reqDuplicate";
      else if (res.status === 429) key = "community.rateLimited";
      else if (data?.error === "spam_blocked") key = "community.spamBlocked";
      else if (res.status === 400) key = "community.reqInvalid";
      setBanner($("#req-status"), t(key, {}, "Could not add your topic request."), "err");
    } else {
      form.reset();
      setBanner($("#req-status"), t("community.reqSaved", {}, "Topic added! Others can upvote it right away."), "ok");
      await fetchSuggestions();
    }
  } catch {
    setBanner($("#req-status"), t("community.reqError", {}, "Could not add your topic request."), "err");
  } finally {
    reqBusy = false;
    if (submitBtn) submitBtn.disabled = false;
  }
});

$("#req-list")?.addEventListener("click", async (event) => {
  const btn = event.target.closest("[data-suggestion-id]");
  if (!btn) return;
  const suggestionId = Number(btn.dataset.suggestionId);
  if (!Number.isInteger(suggestionId) || suggestionId <= 0) return;
  btn.disabled = true;
  try {
    const res = await fetch("/api/community/suggestions/upvote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ suggestionId })
    });
    const data = await res.json();
    if (res.ok && data.ok) {
      const target = (reqState.items || []).find((it) => it.id === suggestionId);
      if (target) {
        target.upvotes = data.upvotes;
        target.upvotedByMe = data.upvotedByMe;
        if (reqSort === "top") {
          reqState.items.sort((a, b) => (b.upvotes - a.upvotes) || (b.id - a.id));
        }
        renderRequests();
      }
    }
  } finally {
    btn.disabled = false;
  }
});

document.addEventListener("dh:language", () => {
  if (pollState) renderAll();
});

Promise.all([ready]).then(() => {
  fetchPoll();
  fetchSuggestions();
});
