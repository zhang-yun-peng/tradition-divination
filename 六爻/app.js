// 六爻摇卦交互逻辑
const MAX_ROUNDS = 6;
let round = 0;
let lines = [];          // 每轮收集的爻值 (6/7/8/9)
let allTosses = [];     // 每轮的 coin 详情

function toss() {
  if (round >= MAX_ROUNDS) return;

  const coins = [document.getElementById('coin1'), document.getElementById('coin2'), document.getElementById('coin3')];
  const result = tossCoins();

  // 翻转动画
  coins.forEach((c, i) => {
    c.classList.add('flipping');
    c.addEventListener('animationend', function handler() {
      c.removeEventListener('animationend', handler);
      c.classList.remove('flipping');
      c.textContent = result.coins[i] ? '正' : '反';
      if (!result.coins[i]) c.classList.add('tails'); else c.classList.remove('tails');
    }, { once: true });
  });

  // 记录结果
  round++;
  lines.push(result.value);
  allTosses.push(result);

  // 更新进度
  const yaoNames = ['初爻','二爻','三爻','四爻','五爻','上爻'];
  document.getElementById('roundLabel').textContent =
    round < MAX_ROUNDS ? `准备摇第 ${round + 1} 爻（${yaoNames[round]}）` : '六爻已齐，请查看卦象';

  // 显示当前爻
  showLine(result, round);

  // 6爻齐备后展示完整结果
  if (round >= MAX_ROUNDS) {
    document.getElementById('tossBtn').disabled = true;
    document.getElementById('coinsArea').style.opacity = '0.5';
    setTimeout(showFinalResult, 600);
  }
}

function showLine(result, r) {
  const area = document.getElementById('linesBuilt');
  const lineInfo = getLineSymbol(result.value);
  const yaoNames = ['初爻','二爻','三爻','四爻','五爻','上爻'];
  const div = document.createElement('div');
  div.className = 'line-row';
  div.innerHTML = `
    <span class="line-label">${yaoNames[r-1]}</span>
    <span class="line-yao ${lineInfo.cls}">${lineInfo.symbol}</span>
    <span style="font-size:clamp(0.7rem,2vw,0.8rem);color:#A08050">${result.label}</span>
    ${result.changing ? '<span style="color:#C41E1A;font-size:clamp(0.7rem,2vw,0.8rem)">动爻</span>' : ''}
  `;
  area.appendChild(div);
}

function showFinalResult() {
  const hexId = buildHexagramId(lines);
  const hex = HEXAGRAM_MAP[hexId];
  if (!hex) return;

  const changing = hasChangingLines(lines);
  const card = document.getElementById('resultCard');

  let html = '';

  // 卦名 & 卦辞
  const upperName = TRIGRAM_NAMES[hex.upper];
  const lowerName = TRIGRAM_NAMES[hex.lower];
  html += `<div class="gua-name">${TRIGRAM_SYMBOLS[hex.upper]}${TRIGRAM_SYMBOLS[hex.lower]} ${hex.name}</div>`;
  html += `<div class="gua-subtitle">上${upperName}下${lowerName} · 本卦</div>`;

  html += `<div class="gua-section"><h4>卦辞</h4>`;
  html += `<p class="original">${hex.judgment}</p>`;
  html += `<p>${hex.judgmentVern}</p></div>`;

  // 六爻爻辞
  html += `<div class="gua-section"><h4>六爻爻辞</h4>`;
  const yaoNames = ['初爻','二爻','三爻','四爻','五爻','上爻'];
  for (let i = 0; i < 6; i++) {
    const isChanging = lines[i] === 6 || lines[i] === 9;
    const marker = isChanging ? ' <span style="color:#C41E1A">← 动爻</span>' : '';
    html += `<p style="${isChanging ? 'color:#C41E1A;font-weight:bold' : ''}">`;
    html += `<strong>${yaoNames[i]}</strong>：${hex.lines[i].orig}（${hex.lines[i].vern}）${marker}</p>`;
  }
  html += `</div>`;

  // 用九/用六
  if (hex.yongJiu) {
    html += `<div class="gua-section"><h4>用九</h4><p class="original">${hex.yongJiu}</p></div>`;
  }
  if (hex.yongLiu) {
    html += `<div class="gua-section"><h4>用六</h4><p class="original">${hex.yongLiu}</p></div>`;
  }

  // 变卦
  if (changing) {
    const changedId = getChangedHexagramId(lines);
    const changedHex = HEXAGRAM_MAP[changedId];
    if (changedHex && changedId !== hexId) {
      html += `<div class="changing-note"><h4 style="color:#8B0000">变卦（之卦）</h4>`;
      html += `<p><strong>${TRIGRAM_SYMBOLS[changedHex.upper]}${TRIGRAM_SYMBOLS[changedHex.lower]} ${changedHex.name}</strong></p>`;
      html += `<p class="original">${changedHex.judgment}</p>`;
      html += `<p>${changedHex.judgmentVern}</p>`;

      // 动爻对应的变卦爻辞
      const changingIndices = getChangingLineIndices(lines);
      html += `<p style="margin-top:8px"><strong>动爻解读：</strong></p>`;
      changingIndices.forEach(idx => {
        const i = idx - 1;
        html += `<p>本卦<strong>${yaoNames[i]}</strong>（${getLineSymbol(lines[i]).desc}）：${hex.lines[i].vern}</p>`;
      });

      html += `</div>`;
    }
  }

  card.innerHTML = html;
  card.classList.add('show');
  document.getElementById('resetBtn').style.display = 'block';
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetDivination() {
  round = 0;
  lines = [];
  allTosses = [];
  document.getElementById('roundLabel').textContent = '准备摇第 1 爻（初爻）';
  document.getElementById('tossBtn').disabled = false;
  document.getElementById('coinsArea').style.opacity = '1';
  document.getElementById('linesBuilt').innerHTML = '';
  document.getElementById('resultCard').classList.remove('show');
  document.getElementById('resultCard').innerHTML = '';
  document.getElementById('resetBtn').style.display = 'none';
  ['coin1','coin2','coin3'].forEach(id => {
    const c = document.getElementById(id);
    c.textContent = '☘';
    c.classList.remove('tails');
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
