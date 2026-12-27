import { DEMO_SAMPLES } from './samples.js';
import { API_PRESETS, extractWithOpenAICompatible } from './ai.js';
import {
  buildCsvContent,
  buildMarkdownTable,
  triggerFileDownload,
  formatExportTimestamp
} from './export.js';

const STORAGE_KEYS = {
  RECORDS: 'chemlit_records_v1',
  API_CONFIG: 'chemlit_api_config_v1'
};

const EDITABLE_FIELDS = [
  'substrate',
  'catalystReagent',
  'solvent',
  'temp',
  'time',
  'yieldMetric',
  'characterization'
];

const state = {
  mode: 'demo',
  selectedDemoId: DEMO_SAMPLES[0].id,
  records: [],
  filters: {
    query: '',
    domain: 'all',
    verified: 'all'
  },
  activeModalRecordId: null
};

// DOM References
const el = {
  activeModeBadge: document.getElementById('activeModeBadge'),
  tabDemo: document.getElementById('tabDemo'),
  tabOnline: document.getElementById('tabOnline'),
  demoPanel: document.getElementById('demoPanel'),
  onlinePanel: document.getElementById('onlinePanel'),
  demoCards: document.getElementById('demoCards'),
  demoSelectedDomain: document.getElementById('demoSelectedDomain'),
  demoSelectedTitle: document.getElementById('demoSelectedTitle'),
  demoSelectedCitation: document.getElementById('demoSelectedCitation'),
  demoExcerptText: document.getElementById('demoExcerptText'),
  btnRunDemoExtract: document.getElementById('btnRunDemoExtract'),
  btnLoadAllDemos: document.getElementById('btnLoadAllDemos'),

  apiConfigStatus: document.getElementById('apiConfigStatus'),
  inputBaseUrl: document.getElementById('inputBaseUrl'),
  inputModel: document.getElementById('inputModel'),
  inputApiKey: document.getElementById('inputApiKey'),
  btnToggleKey: document.getElementById('btnToggleKey'),
  btnSaveApiConfig: document.getElementById('btnSaveApiConfig'),
  btnClearApiConfig: document.getElementById('btnClearApiConfig'),
  inputSourceCitation: document.getElementById('inputSourceCitation'),
  inputDomain: document.getElementById('inputDomain'),
  inputLiteratureText: document.getElementById('inputLiteratureText'),
  btnFillExampleToOnline: document.getElementById('btnFillExampleToOnline'),
  btnClearOnlineText: document.getElementById('btnClearOnlineText'),
  btnRunOnlineExtract: document.getElementById('btnRunOnlineExtract'),
  extractErrorBox: document.getElementById('extractErrorBox'),

  statTotal: document.getElementById('statTotal'),
  statVerified: document.getElementById('statVerified'),
  statFiltered: document.getElementById('statFiltered'),
  searchInput: document.getElementById('searchInput'),
  filterDomain: document.getElementById('filterDomain'),
  filterVerified: document.getElementById('filterVerified'),
  btnAddRow: document.getElementById('btnAddRow'),
  btnExportCsv: document.getElementById('btnExportCsv'),
  btnCopyMd: document.getElementById('btnCopyMd'),
  btnDownloadMd: document.getElementById('btnDownloadMd'),
  btnClearTable: document.getElementById('btnClearTable'),
  tableBody: document.getElementById('tableBody'),
  emptyState: document.getElementById('emptyState'),

  evidenceModal: document.getElementById('evidenceModal'),
  evidenceModalTitle: document.getElementById('evidenceModalTitle'),
  evidenceModalSub: document.getElementById('evidenceModalSub'),
  modalSummaryGrid: document.getElementById('modalSummaryGrid'),
  modalEvidenceQuote: document.getElementById('modalEvidenceQuote'),
  modalSourceFull: document.getElementById('modalSourceFull'),
  btnCloseModal: document.getElementById('btnCloseModal'),
  btnModalCloseFooter: document.getElementById('btnModalCloseFooter'),
  btnModalVerify: document.getElementById('btnModalVerify'),
  toast: document.getElementById('toast')
};

let toastTimer = null;

function uid() {
  return `rec_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function showToast(message) {
  el.toast.textContent = message;
  el.toast.classList.remove('is-hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    el.toast.classList.add('is-hidden');
  }, 2600);
}

function saveRecords() {
  try {
    localStorage.setItem(STORAGE_KEYS.RECORDS, JSON.stringify(state.records));
  } catch {
    // Ignore storage quota errors
  }
}

function loadRecords() {
  try {
    const saved = localStorage.getItem(STORAGE_KEYS.RECORDS);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        state.records = parsed;
        return;
      }
    }
  } catch {
    // Fallback to initial demo rows
  }
  // Pre-populate the first demo sample on first visit so interviewers immediately see a live comparison table
  state.records = buildDemoRecords(DEMO_SAMPLES[0]);
  saveRecords();
}

function buildDemoRecords(sample) {
  return sample.records.map((r) => ({
    id: uid(),
    ...r,
    sourceFullText: sample.excerpt
  }));
}

function loadApiConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.API_CONFIG);
    if (!raw) {
      el.inputBaseUrl.value = API_PRESETS.deepseek.baseUrl;
      el.inputModel.value = API_PRESETS.deepseek.model;
      updateApiStatusIndicator();
      return;
    }
    const cfg = JSON.parse(raw);
    el.inputBaseUrl.value = cfg.baseUrl || API_PRESETS.deepseek.baseUrl;
    el.inputModel.value = cfg.model || API_PRESETS.deepseek.model;
    el.inputApiKey.value = cfg.apiKey || '';
  } catch {
    el.inputBaseUrl.value = API_PRESETS.deepseek.baseUrl;
    el.inputModel.value = API_PRESETS.deepseek.model;
  }
  updateApiStatusIndicator();
}

function updateApiStatusIndicator() {
  const hasKey = Boolean(el.inputApiKey.value.trim());
  const baseUrl = el.inputBaseUrl.value.trim();
  const isLocal = baseUrl.includes('localhost') || baseUrl.includes('127.0.0.1');

  if (hasKey || isLocal) {
    el.apiConfigStatus.textContent = isLocal && !hasKey ? '已配置本地模型端点' : '已配置本地 API Key';
    el.apiConfigStatus.classList.add('is-ready');
  } else {
    el.apiConfigStatus.textContent = '未配置 API Key';
    el.apiConfigStatus.classList.remove('is-ready');
  }
}

function setMode(mode) {
  state.mode = mode;
  const isDemo = mode === 'demo';
  el.tabDemo.classList.toggle('is-active', isDemo);
  el.tabDemo.setAttribute('aria-selected', String(isDemo));
  el.tabOnline.classList.toggle('is-active', !isDemo);
  el.tabOnline.setAttribute('aria-selected', String(!isDemo));

  el.demoPanel.classList.toggle('is-hidden', !isDemo);
  el.onlinePanel.classList.toggle('is-hidden', isDemo);

  el.activeModeBadge.textContent = isDemo ? '离线演示模式' : '在线 AI 模式';
  el.activeModeBadge.classList.toggle('status-pill--demo', isDemo);
  el.activeModeBadge.classList.toggle('status-pill--online', !isDemo);
}

function renderDemoCards() {
  el.demoCards.innerHTML = DEMO_SAMPLES.map((sample) => {
    const selected = sample.id === state.selectedDemoId;
    return `
      <button type="button" class="demo-card ${selected ? 'is-selected' : ''}" data-demo-id="${sample.id}" role="listitem">
        <div class="demo-card-top">
          <span class="domain-chip">${escapeHtml(sample.domain)}</span>
          <span class="demo-count">${sample.records.length} 条反应条件</span>
        </div>
        <h3 class="demo-card-title">${escapeHtml(sample.title)}</h3>
        <p class="demo-card-cite">${escapeHtml(sample.citation)}</p>
      </button>
    `;
  }).join('');

  const current = DEMO_SAMPLES.find((s) => s.id === state.selectedDemoId) || DEMO_SAMPLES[0];
  el.demoSelectedDomain.textContent = current.domain;
  el.demoSelectedTitle.textContent = current.title;
  el.demoSelectedCitation.textContent = current.citation;
  el.demoExcerptText.textContent = current.excerpt;
}

function getFilteredRecords() {
  const q = state.filters.query.trim().toLowerCase();
  return state.records.filter((row) => {
    if (state.filters.domain !== 'all' && row.domain !== state.filters.domain) {
      return false;
    }
    if (state.filters.verified === 'verified' && !row.verified) {
      return false;
    }
    if (state.filters.verified === 'unverified' && row.verified) {
      return false;
    }
    if (!q) return true;
    const haystack = [
      row.source,
      row.domain,
      row.substrate,
      row.catalystReagent,
      row.solvent,
      row.temp,
      row.time,
      row.yieldMetric,
      row.characterization,
      row.evidence
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(q);
  });
}

function renderTable() {
  const filtered = getFilteredRecords();
  const verifiedCount = state.records.filter((r) => r.verified).length;

  el.statTotal.textContent = String(state.records.length);
  el.statVerified.textContent = String(verifiedCount);
  el.statFiltered.textContent = String(filtered.length);

  if (filtered.length === 0) {
    el.tableBody.innerHTML = '';
    el.emptyState.classList.remove('is-hidden');
    return;
  }

  el.emptyState.classList.add('is-hidden');

  el.tableBody.innerHTML = filtered
    .map((row, index) => {
      const cellsHtml = EDITABLE_FIELDS.map(
        (field) => `
          <td>
            <div
              class="editable-cell"
              contenteditable="true"
              spellcheck="false"
              data-id="${row.id}"
              data-field="${field}"
              title="点击可直接行内编辑"
            >${escapeHtml(row[field])}</div>
          </td>
        `
      ).join('');

      const evidenceText = row.evidence || '（暂无原文依据片段）';

      return `
        <tr data-row-id="${row.id}" class="${row.verified ? 'is-verified' : ''}">
          <td>
            <div class="meta-cell">
              <div class="meta-top">
                <span class="row-index">#${index + 1}</span>
                <span class="domain-chip">${escapeHtml(row.domain || '未分类')}</span>
              </div>
              <div
                class="editable-cell source-editable"
                contenteditable="true"
                spellcheck="false"
                data-id="${row.id}"
                data-field="source"
                title="点击编辑文献来源标注"
              >${escapeHtml(row.source)}</div>
              <button
                type="button"
                class="verify-toggle ${row.verified ? 'is-checked' : ''}"
                data-action="toggle-verify"
                data-id="${row.id}"
              >
                ${row.verified ? '✓ 已人工核查' : '○ 待核查'}
              </button>
            </div>
          </td>
          ${cellsHtml}
          <td>
            <div class="evidence-cell-wrap">
              <div class="evidence-preview" title="${escapeHtml(evidenceText)}">${escapeHtml(evidenceText)}</div>
              <button type="button" class="btn-evidence" data-action="inspect-evidence" data-id="${row.id}">
                核查原文
              </button>
            </div>
          </td>
          <td style="text-align:center;">
            <button type="button" class="btn-row-delete" data-action="delete-row" data-id="${row.id}" title="删除该行">
              删除
            </button>
          </td>
        </tr>
      `;
    })
    .join('');
}

function highlightEvidenceInSource(fullText, evidence) {
  if (!fullText) {
    return '<span style="color:#6c788a;">（该条记录未附带完整英文原文，仅保存了依据片段。）</span>';
  }
  const safeFull = escapeHtml(fullText);
  if (!evidence || evidence.trim().length < 8) {
    return safeFull;
  }

  // Try exact substring match first, then fallback to first/last 40-char anchor
  const trimmed = evidence.trim();
  const idx = fullText.indexOf(trimmed);
  if (idx !== -1) {
    return (
      escapeHtml(fullText.slice(0, idx)) +
      `<mark class="highlight-mark">${escapeHtml(fullText.slice(idx, idx + trimmed.length))}</mark>` +
      escapeHtml(fullText.slice(idx + trimmed.length))
    );
  }

  const fragments = trimmed
    .split(/\.\.\.|…/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);

  if (fragments.length > 0) {
    let html = safeFull;
    for (const frag of fragments) {
      const safeFrag = escapeHtml(frag);
      if (html.includes(safeFrag)) {
        html = html.replace(safeFrag, `<mark class="highlight-mark">${safeFrag}</mark>`);
      }
    }
    return html;
  }

  return safeFull;
}

function openEvidenceModal(recordId) {
  const row = state.records.find((r) => r.id === recordId);
  if (!row) return;

  state.activeModalRecordId = recordId;
  el.evidenceModalTitle.textContent = `原文依据核查 · ${row.source || '未命名文献'}`;
  el.evidenceModalSub.textContent = `领域：${row.domain || '未分类'} · 当前状态：${row.verified ? '已人工核查' : '待核查'}`;

  const summaryItems = [
    ['底物', row.substrate],
    ['试剂/催化剂', row.catalystReagent],
    ['溶剂', row.solvent],
    ['温度 / 时间', `${row.temp || '—'} / ${row.time || '—'}`],
    ['收率/性能', row.yieldMetric],
    ['表征手段', row.characterization]
  ];

  el.modalSummaryGrid.innerHTML = summaryItems
    .map(([k, v]) => `<div class="summary-kv"><strong>${k}：</strong>${escapeHtml(v || '—')}</div>`)
    .join('');

  el.modalEvidenceQuote.textContent = row.evidence || '（暂无原文依据片段）';
  el.modalSourceFull.innerHTML = highlightEvidenceInSource(row.sourceFullText, row.evidence);

  el.btnModalVerify.textContent = row.verified ? '取消已核查标记' : '标记为已人工核查';
  el.evidenceModal.classList.remove('is-hidden');
}

function closeEvidenceModal() {
  state.activeModalRecordId = null;
  el.evidenceModal.classList.add('is-hidden');
}

function showOnlineError(msg) {
  el.extractErrorBox.textContent = msg;
  el.extractErrorBox.classList.remove('is-hidden');
}

function clearOnlineError() {
  el.extractErrorBox.textContent = '';
  el.extractErrorBox.classList.add('is-hidden');
}

// Event Bindings
function bindEvents() {
  // Mode tabs
  el.tabDemo.addEventListener('click', () => setMode('demo'));
  el.tabOnline.addEventListener('click', () => setMode('online'));

  // Demo card selection
  el.demoCards.addEventListener('click', (e) => {
    const card = e.target.closest('.demo-card');
    if (!card) return;
    state.selectedDemoId = card.dataset.demoId;
    renderDemoCards();
  });

  // Run single demo extraction
  el.btnRunDemoExtract.addEventListener('click', () => {
    const sample = DEMO_SAMPLES.find((s) => s.id === state.selectedDemoId);
    if (!sample) return;

    const btn = el.btnRunDemoExtract;
    const origText = btn.textContent;
    btn.disabled = true;
    btn.textContent = '正在解析英文文献...';

    setTimeout(() => {
      const newRows = buildDemoRecords(sample);
      state.records.push(...newRows);
      saveRecords();
      renderTable();
      btn.disabled = false;
      btn.textContent = origText;
      showToast(`已从「${sample.title}」提取 ${newRows.length} 条反应条件`);
    }, 260);
  });

  // Load all 3 demos cleanly
  el.btnLoadAllDemos.addEventListener('click', () => {
    const existingSources = new Set(state.records.map((r) => r.source));
    let added = 0;
    for (const sample of DEMO_SAMPLES) {
      const rows = buildDemoRecords(sample);
      for (const row of rows) {
        if (!existingSources.has(row.source)) {
          state.records.push(row);
          existingSources.add(row.source);
          added += 1;
        }
      }
    }
    if (added === 0) {
      // If all already exist, reset to the clean 3-paper benchmark set
      state.records = DEMO_SAMPLES.flatMap(buildDemoRecords);
      added = state.records.length;
    }
    saveRecords();
    renderTable();
    showToast(`已载入全部 3 篇示例文献（共 ${state.records.length} 条反应条件）`);
  });

  // API Presets
  document.querySelectorAll('.chip-btn[data-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const preset = API_PRESETS[btn.dataset.preset];
      if (!preset) return;
      el.inputBaseUrl.value = preset.baseUrl;
      el.inputModel.value = preset.model;
      updateApiStatusIndicator();
      showToast(`已填入 ${btn.textContent} 接口模板`);
    });
  });

  // Toggle API Key visibility
  el.btnToggleKey.addEventListener('click', () => {
    const isPassword = el.inputApiKey.type === 'password';
    el.inputApiKey.type = isPassword ? 'text' : 'password';
    el.btnToggleKey.textContent = isPassword ? '隐藏' : '显示';
  });

  // Save / Clear API config
  el.btnSaveApiConfig.addEventListener('click', () => {
    const cfg = {
      baseUrl: el.inputBaseUrl.value.trim(),
      model: el.inputModel.value.trim(),
      apiKey: el.inputApiKey.value.trim()
    };
    localStorage.setItem(STORAGE_KEYS.API_CONFIG, JSON.stringify(cfg));
    updateApiStatusIndicator();
    showToast('接口配置已保存在当前浏览器本地');
  });

  el.btnClearApiConfig.addEventListener('click', () => {
    localStorage.removeItem(STORAGE_KEYS.API_CONFIG);
    el.inputApiKey.value = '';
    updateApiStatusIndicator();
    showToast('已清除本地保存的 API Key');
  });

  el.btnFillExampleToOnline.addEventListener('click', () => {
    const sample = DEMO_SAMPLES[1];
    el.inputSourceCitation.value = sample.citation;
    el.inputDomain.value = sample.domain;
    el.inputLiteratureText.value = sample.excerpt;
    clearOnlineError();
  });

  el.btnClearOnlineText.addEventListener('click', () => {
    el.inputLiteratureText.value = '';
    el.inputSourceCitation.value = '';
    clearOnlineError();
  });

  // Online AI extraction
  el.btnRunOnlineExtract.addEventListener('click', async () => {
    clearOnlineError();
    const baseUrl = el.inputBaseUrl.value.trim();
    const model = el.inputModel.value.trim();
    const apiKey = el.inputApiKey.value.trim();
    const text = el.inputLiteratureText.value.trim();

    // Auto-persist config on use
    localStorage.setItem(STORAGE_KEYS.API_CONFIG, JSON.stringify({ baseUrl, model, apiKey }));
    updateApiStatusIndicator();

    const btn = el.btnRunOnlineExtract;
    const label = btn.querySelector('.btn-label');
    btn.disabled = true;
    label.textContent = 'AI 正在结构化提取...';

    try {
      const extracted = await extractWithOpenAICompatible({
        baseUrl,
        apiKey,
        model,
        text,
        sourceCitation: el.inputSourceCitation.value,
        domain: el.inputDomain.value
      });

      const withIds = extracted.map((r) => ({ id: uid(), ...r }));
      state.records.push(...withIds);
      saveRecords();
      renderTable();
      showToast(`AI 提取完成，已新增 ${withIds.length} 条记录到对比表`);
    } catch (err) {
      showOnlineError(err.message || '提取失败，请检查接口配置与网络连接。');
    } finally {
      btn.disabled = false;
      label.textContent = '开始 AI 结构化提取';
    }
  });

  // Filters
  el.searchInput.addEventListener('input', (e) => {
    state.filters.query = e.target.value;
    renderTable();
  });

  el.filterDomain.addEventListener('change', (e) => {
    state.filters.domain = e.target.value;
    renderTable();
  });

  el.filterVerified.addEventListener('change', (e) => {
    state.filters.verified = e.target.value;
    renderTable();
  });

  // Table inline editing (save on blur)
  el.tableBody.addEventListener(
    'blur',
    (e) => {
      const cell = e.target.closest('.editable-cell');
      if (!cell) return;
      const { id, field } = cell.dataset;
      const row = state.records.find((r) => r.id === id);
      if (!row || !field) return;

      const nextVal = cell.innerText.trim();
      if (row[field] !== nextVal) {
        row[field] = nextVal;
        saveRecords();
      }
    },
    true
  );

  // Table button actions
  el.tableBody.addEventListener('click', (e) => {
    const actionBtn = e.target.closest('[data-action]');
    if (!actionBtn) return;
    const { action, id } = actionBtn.dataset;

    if (action === 'toggle-verify') {
      const row = state.records.find((r) => r.id === id);
      if (!row) return;
      row.verified = !row.verified;
      saveRecords();
      renderTable();
      showToast(row.verified ? '已标记为人工核查通过' : '已切换为待核查状态');
    } else if (action === 'inspect-evidence') {
      openEvidenceModal(id);
    } else if (action === 'delete-row') {
      state.records = state.records.filter((r) => r.id !== id);
      saveRecords();
      renderTable();
      showToast('已删除该条记录');
    }
  });

  // Add manual row
  el.btnAddRow.addEventListener('click', () => {
    state.records.push({
      id: uid(),
      source: `手动录入 #${state.records.length + 1}`,
      domain: state.filters.domain !== 'all' ? state.filters.domain : '有机合成',
      substrate: '',
      catalystReagent: '',
      solvent: '',
      temp: '',
      time: '',
      yieldMetric: '',
      characterization: '',
      evidence: '手动录入条目',
      sourceFullText: '',
      verified: false
    });
    saveRecords();
    renderTable();
    showToast('已新增空白行，点击单元格即可录入');
  });

  // Exports (export currently filtered view)
  el.btnExportCsv.addEventListener('click', () => {
    const rows = getFilteredRecords();
    if (!rows.length) {
      showToast('当前无可导出的记录');
      return;
    }
    const csv = buildCsvContent(rows);
    triggerFileDownload(csv, `ChemLit-Conditions-${formatExportTimestamp()}.csv`, 'text/csv;charset=utf-8;');
    showToast(`已导出 ${rows.length} 条记录至 CSV（支持 Excel 直接打开）`);
  });

  el.btnCopyMd.addEventListener('click', async () => {
    const rows = getFilteredRecords();
    if (!rows.length) {
      showToast('当前无可复制的记录');
      return;
    }
    const md = buildMarkdownTable(rows);
    try {
      await navigator.clipboard.writeText(md);
      showToast(`已复制 ${rows.length} 条记录的 Markdown 表格到剪贴板`);
    } catch {
      triggerFileDownload(md, `ChemLit-Conditions-${formatExportTimestamp()}.md`, 'text/markdown;charset=utf-8;');
      showToast('浏览器限制剪贴板写入，已自动下载 .md 文件');
    }
  });

  el.btnDownloadMd.addEventListener('click', () => {
    const rows = getFilteredRecords();
    if (!rows.length) {
      showToast('当前无可下载的记录');
      return;
    }
    const md = buildMarkdownTable(rows);
    triggerFileDownload(md, `ChemLit-Conditions-${formatExportTimestamp()}.md`, 'text/markdown;charset=utf-8;');
    showToast(`已下载 ${rows.length} 条记录的 Markdown 表格`);
  });

  el.btnClearTable.addEventListener('click', () => {
    if (!state.records.length) return;
    if (!window.confirm('确认清空当前对比表中的所有记录吗？')) return;
    state.records = [];
    saveRecords();
    renderTable();
    showToast('已清空对比表');
  });

  // Modal controls
  el.btnCloseModal.addEventListener('click', closeEvidenceModal);
  el.btnModalCloseFooter.addEventListener('click', closeEvidenceModal);
  el.evidenceModal.addEventListener('click', (e) => {
    if (e.target === el.evidenceModal) closeEvidenceModal();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !el.evidenceModal.classList.contains('is-hidden')) {
      closeEvidenceModal();
    }
  });
  el.btnModalVerify.addEventListener('click', () => {
    if (!state.activeModalRecordId) return;
    const row = state.records.find((r) => r.id === state.activeModalRecordId);
    if (!row) return;
    row.verified = !row.verified;
    saveRecords();
    renderTable();
    openEvidenceModal(row.id);
    showToast(row.verified ? '已标记为人工核查通过' : '已取消核查标记');
  });
}

// Init
function init() {
  loadRecords();
  loadApiConfig();
  renderDemoCards();
  renderTable();
  bindEvents();
}

init();
