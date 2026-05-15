// 易经卜卦交互逻辑
let divinationLines = [];
let isRunning = false;

/**
 * 逐步起卦（展示每一步过程）
 */
async function startDivination() {
  if (isRunning) return;
  isRunning = true;

  const startBtn = document.getElementById('startBtn');
  const fastBtn = document.getElementById('fastBtn');
  startBtn.disabled = true;
  fastBtn.disabled = true;
  document.getElementById('resetBtn').style.display = 'none';
  document.getElementById('resultCard').classList.remove('show');

  const log = document.getElementById('processLog');
  const fill = document.getElementById('progressFill');
  const stalksVis = document.getElementById('stalksVis');

  divinationLines = [];
  log.innerHTML = '';
  addLog(log, '大衍之数五十，其用四十有九。', 'highlight');
  addLog(log, '开始起卦…');

  const yaoNames = ['初爻','二爻','三爻','四爻','五爻','上爻'];

  for (let i = 0; i < 6; i++) {
    addLog(log, `\n——— ${yaoNames[i]} ———`, 'highlight');

    const result = threeChanges(true);
    divinationLines.push(result.value);

    // 展示三变过程
    result.steps.forEach(s => {
      addLog(log,
        `第${s.change}变：${s.stalks}策 → 分左${s.left}右${s.right} → 挂一 → 余左${s.leftRem}右${s.rightRem} → 归奇${s.remainder} → 剩${s.stalks - s.remainder}策`
      );
    });

    const lineInfo = getLineSymbol(result.value);
    const changeTag = result.changing ? '【动爻】' : '';
    addLog(log,
      `→ ${result.label} (${result.groupSize}×4=${result.value}) ${lineInfo.symbol} ${changeTag}`,
      result.changing ? 'highlight' : ''
    );

    // 更新蓍草可视化
    renderStalks(49 - (i + 1) * 2); // 简化的视觉效果

    fill.style.width = ((i + 1) / 6 * 100) + '%';

    await sleep(i < 5 ? 800 : 400);
  }

  addLog(log, '\n六爻已备，查看卦象 ↓', 'highlight');
  showFinalResult();

  startBtn.disabled = true;
  fastBtn.style.display = 'none';
  startBtn.style.display = 'none';
  document.getElementById('resetBtn').style.display = 'block';
  isRunning = false;
}

/**
 * 快速起卦（跳过过程直接显示结果）
 */
function fastDivination() {
  if (isRunning) return;
  isRunning = true;

  document.getElementById('startBtn').disabled = true;
  document.getElementById('fastBtn').disabled = true;
  document.getElementById('resetBtn').style.display = 'none';

  const log = document.getElementById('processLog');
  const fill = document.getElementById('progressFill');

  const { lines } = fullDivination(false);
  divinationLines = lines;

  log.innerHTML = '';
  addLog(log, '🌿 大衍筮法 · 快速起卦', 'highlight');
  const yaoNames = ['初爻','二爻','三爻','四爻','五爻','上爻'];
  lines.forEach((v, i) => {
    const info = getLineSymbol(v);
    addLog(log, `${yaoNames[i]}：${info.desc}${v===6||v===9?' 【动爻】':''}`);
  });

  fill.style.width = '100%';
  renderStalks(0);

  showFinalResult();

  document.getElementById('startBtn').style.display = 'none';
  document.getElementById('fastBtn').style.display = 'none';
  document.getElementById('resetBtn').style.display = 'block';
  isRunning = false;
}

function showFinalResult() {
  const lines = divinationLines;
  if (lines.length !== 6) return;

  const hexId = buildHexagramId(lines);
  const hex = HEXAGRAM_MAP[hexId];
  if (!hex) return;

  const changing = hasChangingLines(lines);
  const card = document.getElementById('resultCard');
  const yaoNames = ['初爻','二爻','三爻','四爻','五爻','上爻'];

  let html = '';

  // 卦象符号
  html += '<div style="display:flex;flex-direction:column-reverse;align-items:center;gap:4px;margin:12px 0">';
  for (let i = 5; i >= 0; i--) {
    const info = getLineSymbol(lines[i]);
    html += `<span style="font-size:clamp(1.3rem,5vw,1.8rem)" class="${info.cls}">${info.symbol}${info.marker}</span>`;
  }
  html += '</div>';

  html += `<div class="gua-name">${TRIGRAM_SYMBOLS[hex.upper]}${TRIGRAM_SYMBOLS[hex.lower]} ${hex.name}</div>`;
  html += `<div class="gua-subtitle">上${TRIGRAM_NAMES[hex.upper]}下${TRIGRAM_NAMES[hex.lower]} · 本卦</div>`;

  // 卦辞
  html += `<div class="gua-section"><h4>卦辞</h4>`;
  html += `<p class="original">${hex.judgment}</p>`;
  html += `<p>${hex.judgmentVern}</p></div>`;

  // 六爻爻辞
  html += `<div class="gua-section"><h4>六爻爻辞</h4>`;
  for (let i = 0; i < 6; i++) {
    const isChanging = lines[i] === 6 || lines[i] === 9;
    html += `<p style="${isChanging ? 'color:#C41E1A;font-weight:bold' : ''}">`;
    html += `<strong>${yaoNames[i]}</strong>：${hex.lines[i].orig}（${hex.lines[i].vern}）`;
    if (isChanging) html += ' <span style="color:#C41E1A">← 动爻</span>';
    html += '</p>';
  }
  html += '</div>';

  // 用九/用六
  if (hex.yongJiu) html += `<div class="gua-section"><h4>用九</h4><p class="original">${hex.yongJiu}</p></div>`;
  if (hex.yongLiu) html += `<div class="gua-section"><h4>用六</h4><p class="original">${hex.yongLiu}</p></div>`;

  // 变卦
  if (changing) {
    const changedId = getChangedHexagramId(lines);
    const changedHex = HEXAGRAM_MAP[changedId];
    if (changedHex && changedId !== hexId) {
      html += `<div class="changing-note"><h4 style="color:#8B0000">变卦（之卦）</h4>`;
      html += `<p><strong>${TRIGRAM_SYMBOLS[changedHex.upper]}${TRIGRAM_SYMBOLS[changedHex.lower]} ${changedHex.name}</strong></p>`;
      html += `<p class="original">${changedHex.judgment}</p>`;
      html += `<p>${changedHex.judgmentVern}</p>`;

      const idxs = getChangingLineIndices(lines);
      html += `<p style="margin-top:8px"><strong>动爻解读：</strong></p>`;
      idxs.forEach(idx => {
        const i = idx - 1;
        html += `<p>本卦<strong>${yaoNames[i]}</strong>（${getLineSymbol(lines[i]).desc}）：${hex.lines[i].vern}</p>`;
      });
      html += '</div>';
    }
  }

  card.innerHTML = html;
  card.classList.add('show');
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetDivination() {
  divinationLines = [];
  isRunning = false;
  document.getElementById('startBtn').style.display = 'inline';
  document.getElementById('fastBtn').style.display = 'inline';
  document.getElementById('startBtn').disabled = false;
  document.getElementById('fastBtn').disabled = false;
  document.getElementById('resetBtn').style.display = 'none';
  document.getElementById('resultCard').classList.remove('show');
  document.getElementById('progressFill').style.width = '0%';
  document.getElementById('processLog').innerHTML = '<div class="step">分而为二以象两，挂一以象三，揲之以四以象四时，归奇于扐以象闰。</div><div class="step">等待起卦...</div>';
  renderStalks(49);
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

// 蓍草可视化
function renderStalks(count) {
  const container = document.getElementById('stalksVis');
  const total = 50;
  container.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const stalk = document.createElement('div');
    stalk.className = 'stalk';
    if (i >= count) stalk.classList.add('used');
    container.appendChild(stalk);
  }
}

function addLog(container, text, cls = '') {
  const div = document.createElement('div');
  div.className = 'step' + (cls ? ' ' + cls : '');
  div.textContent = text;
  container.appendChild(div);
  container.scrollTop = container.scrollHeight;
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms));
}

// 初始化
document.addEventListener('DOMContentLoaded', () => {
  renderStalks(49);
});
