// 抽签应用逻辑
let drawnSticks = new Set();

function drawStick() {
  const btn = document.getElementById('drawBtn');
  const tube = document.getElementById('tube');
  const resultCard = document.getElementById('resultCard');
  const resetLink = document.getElementById('resetLink');
  const tubeArea = document.getElementById('tubeArea');

  if (drawnSticks.size >= FORTUNE_STICKS.length) {
    alert('签筒中的签已全部抽完，请重新开始。');
    return;
  }

  btn.disabled = true;
  resultCard.classList.remove('show');
  resultCard.innerHTML = '';

  // 概率抽取签级，再匹配对应签文的签
  const stick = pickStickByWeight();

  // 摇晃动画
  tube.classList.add('shaking');

  // 飞出的签条
  const flying = document.createElement('div');
  flying.className = 'flying-stick';
  tubeArea.appendChild(flying);

  tube.addEventListener('animationend', function onShake() {
    tube.removeEventListener('animationend', onShake);
    tube.classList.remove('shaking');
    flying.remove();
    showResult(stick);
    btn.disabled = false;
    btn.textContent = '🎋 再摇一签';
    resetLink.style.display = 'inline';
  }, { once: true });
}

function pickStickByWeight() {
  // 按签级权重随机抽取
  const available = FORTUNE_STICKS.filter(s => !drawnSticks.has(s.id));
  if (available.length === 0) return null;

  // 加权随机选签级
  const totalWeight = LEVEL_WEIGHTS.reduce((s, l) => s + l.weight, 0);
  let rand = Math.random() * totalWeight;
  let pickedLevel = '';
  for (const lw of LEVEL_WEIGHTS) {
    rand -= lw.weight;
    if (rand <= 0) { pickedLevel = lw.level; break; }
  }

  // 从该级别中随机选一根未抽过的签
  const candidates = available.filter(s => s.level === pickedLevel);
  // 如果该级别没签了，从所有可用签中随机
  const pool = candidates.length > 0 ? candidates : available;
  const pick = pool[Math.floor(Math.random() * pool.length)];

  drawnSticks.add(pick.id);
  return pick;
}

function showResult(stick) {
  const card = document.getElementById('resultCard');
  card.innerHTML = `
    <span class="level-badge level-${stick.level}">${stick.level} · 第${stick.id}签</span>
    <div class="poem">
      ${stick.poem.map(l => `<span class="poem-line">${l}</span>`).join('')}
    </div>
    <div class="interp">
      <h4>🏢 事业</h4><p>${stick.career}</p>
      <h4>💕 感情</h4><p>${stick.love}</p>
      <h4>💰 财运</h4><p>${stick.wealth}</p>
      <h4>🏥 健康</h4><p>${stick.health}</p>
    </div>
    <div class="story">${stick.story}</div>
  `;
  card.classList.add('show');
  card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function resetDraw() {
  drawnSticks.clear();
  document.getElementById('resultCard').classList.remove('show');
  document.getElementById('resultCard').innerHTML = '';
  document.getElementById('drawBtn').textContent = '🎋 摇 签';
  document.getElementById('drawBtn').disabled = false;
  document.getElementById('resetLink').style.display = 'none';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
