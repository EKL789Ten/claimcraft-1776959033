/* ==========================================================================
   Claimcraft · app.js
   Client-side thesis generation. BYO API key. No server, no tracking.
   ========================================================================== */

/* ------------------------------------------------------------------
   Subject archetypes — discipline-native thesis structures.
   Used both for auto-detection hints and as guidance in the prompt.
------------------------------------------------------------------- */
const ARCHETYPES = {
  history: {
    label: 'History',
    form: 'Causal argument',
    guidance:
      'Causal claim connecting an event to a consequence. Form: "Although [conventional view], [cause] produced [outcome] because [mechanism], as seen in [evidence]." Avoid narration; foreground causation.',
    keywords: [
      'war', 'revolution', 'empire', 'century', 'dynasty', 'colonial', 'civil rights', 'treaty',
      'cold war', 'reconstruction', 'ancient', 'medieval', 'post-war'
    ],
  },
  literature: {
    label: 'Literature / English',
    form: 'Interpretive claim',
    guidance:
      'An interpretive reading of a text that advances a non-obvious claim about meaning, form, or context. Form: "In [work], [author] uses [formal device] to [thematic effect], complicating [conventional reading]." Avoid plot summary.',
    keywords: [
      'novel', 'poem', 'shakespeare', 'narrator', 'metaphor', 'symbol', 'character', 'chapter',
      'gatsby', 'hamlet', 'austen', 'dickens', 'literary', 'poetry', 'play'
    ],
  },
  biology: {
    label: 'Biology / life sciences',
    form: 'Hypothesis',
    guidance:
      'Directional hypothesis with a measurable prediction. Form: "We hypothesize that [independent variable] will [direction of effect] [dependent variable] because [mechanism]; if true, [measurable outcome] will be observed." Not a value claim.',
    keywords: [
      'cell', 'gene', 'protein', 'organism', 'species', 'photosynthesis', 'enzyme', 'ecosystem',
      'dna', 'evolution', 'metabolism', 'microbial', 'neuron'
    ],
  },
  chemistry: {
    label: 'Chemistry / physical sciences',
    form: 'Hypothesis / technical claim',
    guidance:
      'Predictive claim about a mechanism or measurable relationship. Form: "Increasing [variable] will [predicted change] in [measured property] due to [mechanism], measurable via [method]."',
    keywords: ['reaction', 'catalyst', 'molecule', 'compound', 'ph', 'solution', 'thermodynam'],
  },
  psychology: {
    label: 'Psychology',
    form: 'Empirical claim',
    guidance:
      'Testable claim about a psychological construct and its predictors/effects. Form: "[Construct] predicts [outcome] in [population], because [mechanism], moderated by [variable]."',
    keywords: [
      'cognitive', 'behavior', 'anxiety', 'depression', 'adolescent', 'memory', 'attention',
      'social media', 'mental health'
    ],
  },
  sociology: {
    label: 'Sociology',
    form: 'Structural claim',
    guidance:
      'Claim linking a structural condition to a social outcome. Form: "[Structural condition] produces [social outcome] by [mechanism], evident in [case]; this complicates [conventional framing]."',
    keywords: ['class', 'inequality', 'community', 'identity', 'gender', 'race', 'social'],
  },
  'political-science': {
    label: 'Political science',
    form: 'Causal / policy claim',
    guidance:
      'Argues a relationship between institutions, actors, or policies. Form: "[Policy or institution] leads to [political outcome] because [causal mechanism], as shown by [case]; contrary to [rival explanation]."',
    keywords: ['policy', 'election', 'government', 'democracy', 'voter', 'party', 'legislation'],
  },
  economics: {
    label: 'Economics / business',
    form: 'Causal / empirical claim',
    guidance:
      'Quantitative causal claim about an economic relationship. Form: "A one-unit increase in [X] causes [effect on Y] through [mechanism], conditional on [context]."',
    keywords: ['market', 'price', 'inflation', 'firm', 'labor', 'gdp', 'consumer'],
  },
  philosophy: {
    label: 'Philosophy / ethics',
    form: 'Normative argument',
    guidance:
      'A defended position on a philosophical question. Form: "[Position] is correct because [premise 1] and [premise 2]; the standard objection [X] fails because [reason]."',
    keywords: ['ethics', 'moral', 'justice', 'virtue', 'kant', 'utilitarian', 'rights'],
  },
  'computer-science': {
    label: 'Computer science',
    form: 'Technical contribution claim',
    guidance:
      'States a technical contribution and why it outperforms alternatives. Form: "[Approach] outperforms [baseline] on [task] because [mechanism], measured by [metric]; the tradeoff is [limitation]."',
    keywords: ['algorithm', 'model', 'neural', 'software', 'system', 'dataset', 'performance'],
  },
  nursing: {
    label: 'Nursing / health sciences',
    form: 'Evidence-based practice claim',
    guidance:
      'Applies evidence to a clinical question. Form: "For [population], [intervention] improves [outcome] compared to [comparison] because [mechanism], supported by [study level]."',
    keywords: ['patient', 'clinical', 'nursing', 'care', 'treatment', 'diagnosis', 'symptom'],
  },
  environmental: {
    label: 'Environmental science',
    form: 'Empirical / policy claim',
    guidance:
      'Links environmental mechanism to an outcome or policy implication. Form: "[Environmental driver] causes [observed effect] through [mechanism]; effective mitigation requires [policy/intervention]."',
    keywords: ['climate', 'pollution', 'ecosystem', 'sustainab', 'carbon', 'species', 'habitat'],
  },
  education: {
    label: 'Education',
    form: 'Pedagogical / empirical claim',
    guidance:
      'Claim about an educational practice and its effect on learning. Form: "[Practice] improves [learning outcome] for [population] because [mechanism], evidenced by [data]."',
    keywords: ['student', 'classroom', 'teacher', 'curriculum', 'learning', 'pedagogy'],
  },
};

function detectDiscipline(topic, position) {
  const text = `${topic} ${position}`.toLowerCase();
  let best = { key: 'history', score: 0 };
  for (const [key, spec] of Object.entries(ARCHETYPES)) {
    let score = 0;
    for (const kw of spec.keywords) {
      if (text.includes(kw)) score += kw.length;
    }
    if (score > best.score) best = { key, score };
  }
  return best.score > 0 ? best.key : 'history';
}

/* ------------------------------------------------------------------
   Theme toggle
------------------------------------------------------------------- */
(function themeToggle() {
  const toggle = document.querySelector('[data-theme-toggle]');
  const root = document.documentElement;
  const prefersDark = matchMedia('(prefers-color-scheme: dark)').matches;
  let theme = prefersDark ? 'dark' : 'light';
  root.setAttribute('data-theme', theme);
  updateToggle();

  function updateToggle() {
    const toDark = theme === 'light';
    toggle.setAttribute('aria-label', `Switch to ${toDark ? 'dark' : 'light'} mode`);
    toggle.setAttribute('aria-pressed', String(theme === 'dark'));
    toggle.innerHTML =
      theme === 'dark'
        ? `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41"/></svg>`
        : `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
  }

  toggle.addEventListener('click', () => {
    theme = theme === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', theme);
    updateToggle();
  });
})();

/* ------------------------------------------------------------------
   Reveal API key toggle
------------------------------------------------------------------- */
(function keyReveal() {
  const btn = document.querySelector('[data-reveal-key]');
  const input = document.getElementById('api-key');
  btn.addEventListener('click', () => {
    const shown = input.type === 'text';
    input.type = shown ? 'password' : 'text';
    btn.setAttribute('aria-pressed', String(!shown));
    btn.setAttribute('aria-label', shown ? 'Show API key' : 'Hide API key');
    btn.textContent = shown ? 'Show' : 'Hide';
  });
})();

/* ------------------------------------------------------------------
   Session-only key persistence (cleared when tab closes)
------------------------------------------------------------------- */
(function sessionKey() {
  const input = document.getElementById('api-key');
  try {
    const saved = sessionStorage.getItem('cc_key');
    if (saved) input.value = saved;
    input.addEventListener('input', () => {
      try {
        sessionStorage.setItem('cc_key', input.value);
      } catch (_) {}
    });
  } catch (_) {
    // sandboxed frames block storage; silently continue
  }
})();

/* ------------------------------------------------------------------
   Dialogs
------------------------------------------------------------------- */
document.querySelectorAll('[data-open-dialog]').forEach((a) => {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    const id = a.getAttribute('data-open-dialog');
    const dlg = document.getElementById(id);
    if (dlg && typeof dlg.showModal === 'function') dlg.showModal();
  });
});

/* ------------------------------------------------------------------
   Year in footer
------------------------------------------------------------------- */
document.getElementById('yr').textContent = String(new Date().getFullYear());

/* ------------------------------------------------------------------
   Main form handler
------------------------------------------------------------------- */
const form = document.getElementById('thesis-form');
const btn = document.getElementById('generate-btn');
const errBox = document.getElementById('form-error');
const resultsSection = document.getElementById('results');
const resultsList = document.getElementById('results-list');
const liveRegion = document.getElementById('status-live');

function showError(msg) {
  errBox.textContent = msg;
  errBox.hidden = false;
  errBox.focus?.();
}
function clearError() {
  errBox.hidden = true;
  errBox.textContent = '';
}
function setLoading(loading) {
  btn.disabled = loading;
  btn.setAttribute('data-loading', String(loading));
  btn.setAttribute('aria-busy', String(loading));
  resultsSection.setAttribute('aria-busy', String(loading));
  liveRegion.textContent = loading ? 'Generating thesis options…' : '';
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearError();

  const data = Object.fromEntries(new FormData(form).entries());
  const provider = data.provider;
  const apiKey = (data['api-key'] || '').trim();
  const topic = (data.topic || '').trim();

  if (!apiKey) return showError('Please enter your API key.');
  if (!topic) return showError('Please enter a topic.');

  // Resolve discipline
  const disciplineKey =
    data.discipline === 'auto' ? detectDiscipline(topic, data.position || '') : data.discipline;
  const archetype = ARCHETYPES[disciplineKey];

  setLoading(true);
  resultsSection.hidden = false;
  resultsList.innerHTML = renderSkeletons();

  try {
    const theses = await generateTheses({
      provider,
      apiKey,
      topic,
      position: data.position || '',
      evidence: data.evidence || '',
      voiceSeed: data['voice-seed'] || '',
      level: data.level,
      essayType: data['essay-type'],
      strength: data.strength,
      concession: !!data.concession,
      eslMode: !!data['esl-mode'],
      explain: !!data.explain,
      archetype,
      disciplineKey,
    });

    renderResults(theses, { explain: !!data.explain, archetype });
    liveRegion.textContent = `${theses.length} thesis options ready.`;
  } catch (err) {
    resultsList.innerHTML = '';
    showError(err.message || 'Something went wrong. Check your API key and try again.');
    liveRegion.textContent = 'Generation failed.';
  } finally {
    setLoading(false);
  }
});

/* ------------------------------------------------------------------
   LLM call
------------------------------------------------------------------- */
async function generateTheses(opts) {
  const systemPrompt = buildSystemPrompt(opts);
  const userPrompt = buildUserPrompt(opts);

  let raw;
  if (opts.provider === 'openai') {
    raw = await callOpenAI(opts.apiKey, systemPrompt, userPrompt);
  } else {
    raw = await callAnthropic(opts.apiKey, systemPrompt, userPrompt);
  }

  const parsed = parseJSON(raw);
  if (!parsed || !Array.isArray(parsed.theses)) {
    throw new Error(
      'The model returned an unexpected response. Try again, and consider switching providers.'
    );
  }

  // Arguability audit — filter out clearly descriptive claims client-side.
  const descriptive = /^(the |this |there (is|are)|[A-Z][a-z]+ (is|are|was|were) (a|an|the|very|often|mostly))/;
  const filtered = parsed.theses
    .map((t, i) => ({
      thesis: (t.thesis || '').trim(),
      why: (t.why || '').trim(),
      score: typeof t.arguability === 'number' ? t.arguability : 3,
      tag: t.tag || (i === 0 ? 'Recommended' : i === 1 ? 'Stronger claim' : 'Alternative'),
    }))
    .filter((t) => t.thesis.length > 20 && !descriptive.test(t.thesis) && t.score >= 3);

  if (!filtered.length) {
    throw new Error(
      'The model produced only descriptive (non-arguable) options. Add a clearer position in the Stance field and try again.'
    );
  }
  return filtered.slice(0, 3);
}

function buildSystemPrompt({ archetype, disciplineKey, essayType, level, strength, concession, eslMode, explain }) {
  return [
    'You are Claimcraft, an expert academic writing tutor. You produce thesis statements that are specific, arguable, and disciplinarily appropriate.',
    `Discipline: ${archetype.label} (key: ${disciplineKey}).`,
    `Discipline-native thesis form: ${archetype.form}.`,
    `Guidance for this discipline: ${archetype.guidance}`,
    `Essay type: ${essayType}. Assignment level: ${level}. Boldness: ${strength}.`,
    concession
      ? 'Every thesis MUST use a concession structure of the form "Although [opposing view], [claim] because [reason]."'
      : 'A concession structure is optional; use it only when natural.',
    eslMode
      ? 'The writer is a non-native English speaker. Use plain, natural phrasing — avoid overly smooth, templated, or AI-typical wording that triggers false positives on AI detectors. Prefer clear short-to-medium sentences.'
      : '',
    'ABSOLUTE RULES:',
    '- Output ONLY valid JSON. No prose outside JSON.',
    '- Each thesis MUST be arguable (someone could disagree). If a candidate is descriptive, rewrite it into an argument before returning.',
    '- Each thesis MUST be specific to the provided topic, stance, and evidence. NEVER produce fill-in-the-blank generic phrasing.',
    '- Theses must be 1–2 sentences, not a paragraph.',
    explain
      ? 'Include a one-sentence "why" explaining WHAT makes the thesis arguable (the disagreement locus) — not a summary of the thesis.'
      : 'Keep "why" empty ("").',
    'Respond with JSON shaped exactly like: {"theses":[{"thesis":"...","arguability":1-5,"why":"...","tag":"Recommended|Stronger claim|Alternative"}, ... 3 items]}.',
  ]
    .filter(Boolean)
    .join('\n');
}

function buildUserPrompt({ topic, position, evidence, voiceSeed }) {
  const lines = [`Topic: ${topic}`];
  if (position) lines.push(`Stance: ${position}`);
  if (evidence) lines.push(`Specific evidence/angle: ${evidence}`);
  if (voiceSeed) lines.push(`Voice calibration (match register and sentence length of this): "${voiceSeed}"`);
  lines.push('Generate 3 thesis options. Return ONLY the JSON object described.');
  return lines.join('\n');
}

async function callOpenAI(key, system, user) {
  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      model: 'gpt-4o-mini',
      temperature: 0.7,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(openAIError(res.status, t));
  }
  const j = await res.json();
  return j.choices?.[0]?.message?.content || '';
}

async function callAnthropic(key, system, user) {
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': key,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: 'claude-haiku-4-5',
      max_tokens: 1024,
      temperature: 0.7,
      system,
      messages: [{ role: 'user', content: user }],
    }),
  });
  if (!res.ok) {
    const t = await res.text();
    throw new Error(anthropicError(res.status, t));
  }
  const j = await res.json();
  return j.content?.[0]?.text || '';
}

function openAIError(status, body) {
  if (status === 401) return 'OpenAI rejected the API key. Check that it is valid and has not been revoked.';
  if (status === 429) return 'OpenAI rate limit or quota exceeded. Wait a moment and try again.';
  if (status >= 500) return 'OpenAI is having trouble right now. Try again in a minute.';
  return `OpenAI error (${status}). ${safeDetail(body)}`;
}
function anthropicError(status, body) {
  if (status === 401) return 'Anthropic rejected the API key. Check that it is valid.';
  if (status === 429) return 'Anthropic rate limit exceeded. Wait a moment and try again.';
  if (status >= 500) return 'Anthropic is having trouble right now. Try again in a minute.';
  return `Anthropic error (${status}). ${safeDetail(body)}`;
}
function safeDetail(body) {
  try {
    const j = JSON.parse(body);
    return j.error?.message || '';
  } catch {
    return '';
  }
}
function parseJSON(text) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (match) {
      try {
        return JSON.parse(match[0]);
      } catch {}
    }
    return null;
  }
}

/* ------------------------------------------------------------------
   Rendering
------------------------------------------------------------------- */
function renderSkeletons() {
  return Array.from({ length: 3 })
    .map(
      () => `
      <article class="thesis-card" aria-hidden="true">
        <div class="thesis-body" style="opacity:.4">Drafting an arguable thesis…</div>
      </article>`
    )
    .join('');
}

function escapeHTML(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderResults(theses, { explain, archetype }) {
  resultsList.innerHTML = theses
    .map(
      (t, i) => `
    <article class="thesis-card" aria-labelledby="t-${i}-title">
      <header>
        <span class="thesis-rank">${escapeHTML(t.tag)}</span>
        <span class="thesis-badge">${escapeHTML(archetype.label)} · ${escapeHTML(archetype.form)}</span>
      </header>
      <p class="thesis-body" id="t-${i}-title">${escapeHTML(t.thesis)}</p>
      ${
        explain && t.why
          ? `<p class="thesis-why"><strong>Why this argues:</strong> ${escapeHTML(t.why)}</p>`
          : ''
      }
      <div class="thesis-actions">
        <button type="button" class="btn-ghost btn-sm" data-copy="${i}" aria-label="Copy thesis ${i + 1}">
          Copy
        </button>
        <span class="copied" id="copied-${i}" hidden>Copied to clipboard</span>
      </div>
    </article>
  `
    )
    .join('');

  resultsList.querySelectorAll('[data-copy]').forEach((b) => {
    b.addEventListener('click', async () => {
      const i = Number(b.getAttribute('data-copy'));
      const txt = theses[i].thesis;
      try {
        await navigator.clipboard.writeText(txt);
        const c = document.getElementById(`copied-${i}`);
        c.hidden = false;
        liveRegion.textContent = 'Thesis copied to clipboard.';
        setTimeout(() => {
          c.hidden = true;
        }, 2500);
      } catch {
        liveRegion.textContent = 'Unable to copy. Select the text manually.';
      }
    });
  });

  resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
