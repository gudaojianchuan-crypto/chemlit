/**
 * ChemLit Online AI Extraction Module
 * Direct browser-to-LLM calls using OpenAI-compatible /chat/completions API.
 * API credentials stay strictly in browser localStorage.
 */

export const API_PRESETS = {
  deepseek: {
    baseUrl: 'https://api.deepseek.com/v1',
    model: 'deepseek-chat'
  },
  openai: {
    baseUrl: 'https://api.openai.com/v1',
    model: 'gpt-4o-mini'
  },
  siliconflow: {
    baseUrl: 'https://api.siliconflow.cn/v1',
    model: 'Qwen/Qwen2.5-72B-Instruct'
  },
  dashscope: {
    baseUrl: 'https://dashscope.aliyuncs.com/compatible-mode/v1',
    model: 'qwen-plus'
  },
  ollama: {
    baseUrl: 'http://localhost:11434/v1',
    model: 'qwen2.5:14b'
  }
};

const SYSTEM_PROMPT = `You are a senior chemistry and chemical engineering literature curator.
Your task is to extract standardized reaction or synthesis conditions from an English scientific paper abstract or Experimental Section.

Return ONLY valid JSON with the following exact structure (no markdown commentary outside JSON):
{
  "records": [
    {
      "substrate": "Reactants / precursors with key stoichiometry if stated",
      "catalystReagent": "Catalyst, ligand, additive, base, modulator, atmosphere, or flow conditions",
      "solvent": "Solvent system and ratio/volume, or 'Gas-phase (solvent-free)' / 'Neat' if applicable",
      "temp": "Reaction temperature (e.g., '60 °C', 'rt')",
      "time": "Reaction duration or time-on-stream (e.g., '12 h', '50 h TOS')",
      "yieldMetric": "Isolated/GC yield, conversion, selectivity, BET surface area, or key performance metric",
      "characterization": "Analytical and characterization methods mentioned (e.g., 1H NMR, XRD, XPS, SEM)",
      "evidence": "A concise verbatim English quote copied directly from the input text supporting this row"
    }
  ]
}

Strict scientific rules:
1. If the passage describes multiple distinct entries/conditions (e.g., optimization table or two substrates), output one object per entry in "records".
2. Never fabricate values. If a field is not mentioned in the text, output "Not reported".
3. Keep chemical formulas, units, and equivalents faithful to the original text.
4. "evidence" MUST be verbatim text copied from the user's input so a chemist can audit it.`;

function normalizeBaseUrl(rawUrl) {
  const trimmed = (rawUrl || '').trim().replace(/\/+$/, '');
  if (!trimmed) return '';
  if (trimmed.endsWith('/chat/completions')) {
    return trimmed;
  }
  return `${trimmed}/chat/completions`;
}

function parseJsonResponse(rawContent) {
  if (!rawContent || typeof rawContent !== 'string') {
    throw new Error('模型返回内容为空，请重试。');
  }

  let cleaned = rawContent.trim();
  const fencedMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fencedMatch) {
    cleaned = fencedMatch[1].trim();
  }

  try {
    const parsed = JSON.parse(cleaned);
    if (Array.isArray(parsed)) {
      return parsed;
    }
    if (parsed && Array.isArray(parsed.records)) {
      return parsed.records;
    }
    if (parsed && typeof parsed === 'object') {
      return [parsed];
    }
  } catch {
    const firstBrace = cleaned.indexOf('{');
    const lastBrace = cleaned.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace > firstBrace) {
      const sliced = cleaned.slice(firstBrace, lastBrace + 1);
      const parsed = JSON.parse(sliced);
      if (parsed && Array.isArray(parsed.records)) {
        return parsed.records;
      }
      if (parsed && typeof parsed === 'object') {
        return [parsed];
      }
    }
  }

  throw new Error('无法解析模型返回的 JSON 结构，请确认模型支持结构化 JSON 输出或更换模型重试。');
}

export async function extractWithOpenAICompatible({
  baseUrl,
  apiKey,
  model,
  text,
  sourceCitation,
  domain
}) {
  const endpoint = normalizeBaseUrl(baseUrl);
  if (!endpoint) {
    throw new Error('请先填写有效的 Base URL。');
  }
  if (!model || !model.trim()) {
    throw new Error('请先填写 Model 名称。');
  }
  if (!text || text.trim().length < 20) {
    throw new Error('请粘贴至少 20 个字符的英文文献段落。');
  }

  const headers = {
    'Content-Type': 'application/json'
  };
  if (apiKey && apiKey.trim()) {
    headers.Authorization = `Bearer ${apiKey.trim()}`;
  }

  const payload = {
    model: model.trim(),
    temperature: 0.1,
    messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      {
        role: 'user',
        content: `Extract structured reaction/synthesis conditions from the following English chemistry literature text:\n\n${text.trim()}`
      }
    ]
  };

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers,
      body: JSON.stringify(payload)
    });
  } catch (networkErr) {
    throw new Error(
      `网络请求失败（可能是 Base URL 不可达或接口未开启浏览器 CORS 跨域）：${networkErr.message}`
    );
  }

  if (!response.ok) {
    let detail = '';
    try {
      const errBody = await response.json();
      detail = errBody?.error?.message || JSON.stringify(errBody);
    } catch {
      detail = await response.text().catch(() => '');
    }
    throw new Error(`接口返回错误 (HTTP ${response.status})：${detail || response.statusText}`);
  }

  const data = await response.json();
  const content = data?.choices?.[0]?.message?.content;
  const rawRecords = parseJsonResponse(content);

  if (!rawRecords.length) {
    throw new Error('模型未从文本中提取到有效反应条件条目。');
  }

  const defaultSource = sourceCitation?.trim() || `AI 提取 (${new Date().toLocaleTimeString('zh-CN', { hour12: false })})`;

  return rawRecords.map((item, idx) => ({
    source: rawRecords.length > 1 ? `${defaultSource} #${idx + 1}` : defaultSource,
    domain: domain || '其他化学文献',
    substrate: String(item.substrate ?? 'Not reported').trim(),
    catalystReagent: String(item.catalystReagent ?? item.catalyst ?? 'Not reported').trim(),
    solvent: String(item.solvent ?? 'Not reported').trim(),
    temp: String(item.temp ?? item.temperature ?? 'Not reported').trim(),
    time: String(item.time ?? 'Not reported').trim(),
    yieldMetric: String(item.yieldMetric ?? item.yield ?? 'Not reported').trim(),
    characterization: String(item.characterization ?? 'Not reported').trim(),
    evidence: String(item.evidence ?? '').trim(),
    sourceFullText: text.trim(),
    verified: false
  }));
}
