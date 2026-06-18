// ── CONFIG ──
const CLAUDE_MODEL = 'claude-sonnet-4-6';

// ── NAV ACTIVE STATE ──
document.addEventListener('DOMContentLoaded', () => {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('nav a').forEach(a => {
    if (a.getAttribute('href') === page) a.classList.add('active');
  });
  // countdown
  if (document.getElementById('cd-d')) startCountdown();
});

// ── COUNTDOWN ──
function startCountdown() {
  const target = new Date('2026-06-11T01:00:00Z');
  function tick() {
    const diff = target - new Date();
    if (diff <= 0) { ['cd-d','cd-h','cd-m','cd-s'].forEach(id => { const el = document.getElementById(id); if(el) el.textContent='00'; }); return; }
    const pad = n => String(Math.floor(n)).padStart(2,'0');
    const set = (id, v) => { const el = document.getElementById(id); if(el) el.textContent = pad(v); };
    set('cd-d', diff/86400000);
    set('cd-h', (diff%86400000)/3600000);
    set('cd-m', (diff%3600000)/60000);
    set('cd-s', (diff%60000)/1000);
  }
  tick(); setInterval(tick, 1000);
}

// ── CLAUDE API CALL ──
async function askClaude(systemPrompt, userPrompt, useWebSearch = true) {
  const tools = useWebSearch ? [{ type: 'web_search_20250305', name: 'web_search' }] : [];
  const body = {
    model: CLAUDE_MODEL,
    max_tokens: 1000,
    system: systemPrompt,
    messages: [{ role: 'user', content: userPrompt }],
  };
  if (useWebSearch) body.tools = tools;

  const res = await fetch('/.netlify/functions/claude', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return data.content.filter(b => b.type === 'text').map(b => b.text).join('');
}

// ── RENDER AI BOX ──
async function renderAI(boxId, systemPrompt, userPrompt) {
  const box = document.getElementById(boxId);
  if (!box) return;
  box.innerHTML = '<div class="ai-loading">AI 分析中</div>';
  try {
    const text = await askClaude(systemPrompt, userPrompt);
    box.innerHTML = `<div class="ai-result">${formatAIText(text)}</div>`;
  } catch(e) {
    box.innerHTML = `<div style="color:var(--muted);font-size:12px;">分析暫時無法取得，請稍後重試。</div>`;
  }
}

// ── FORMAT AI TEXT → HTML ──
function formatAIText(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong style="color:#fff">$1</strong>')
    .replace(/##\s(.+)/g, '<div class="ai-box-title" style="margin-top:14px">$1</div>')
    .replace(/\n\n/g, '</p><p style="margin-bottom:8px">')
    .replace(/\n/g, '<br>');
}

// ── STARS RENDER ──
function renderStars(n) {
  return Array.from({length:5}, (_,i) =>
    `<span class="${i < n ? '' : 'off'}">★</span>`
  ).join('');
}

// ── SHARED HEADER ──
function injectHeader() {
  const h = document.getElementById('main-header');
  if (!h) return;
  h.innerHTML = `
    <a class="logo" href="index.html">
      <div class="logo-hex">🌺</div>
      <div class="logo-text">紅花<span>實驗室</span></div>
    </a>
    <nav>
      <a href="index.html">首頁</a>
      <a href="predict.html">AI推薦</a>
      <a href="odds.html">盤口</a>
      <a href="teams.html">球隊</a>
      <a href="bankroll.html">資金管理</a>
    </nav>
  `;
}

// ── SHARED FOOTER ──
function injectFooter() {
  const f = document.getElementById('main-footer');
  if (!f) return;
  f.innerHTML = `
    <div class="footer-logo">紅花<span>實驗室</span> LAB</div>
    <div class="footer-note">AI 預測僅供參考，本平台不涉及任何博彩活動 · UTC+8</div>
  `;
}

document.addEventListener('DOMContentLoaded', () => {
  injectHeader();
  injectFooter();
});
