// 六爻金钱卦核心算法

/**
 * 掷三枚铜钱，返回结果
 * @returns {{ coins: boolean[], value: number, label: string, changing: boolean }}
 *   coins: [正, 正, 正] true=正面, false=反面
 *   value: 6=老阴, 7=少阳, 8=少阴, 9=老阳
 */
function tossCoins() {
  const coins = [Math.random() < 0.5, Math.random() < 0.5, Math.random() < 0.5];
  const heads = coins.filter(c => c).length;

  let value, label, changing;
  switch (heads) {
    case 3: value = 9; label = '老阳'; changing = true; break;  // 三正
    case 2: value = 7; label = '少阳'; changing = false; break; // 两正一反
    case 1: value = 8; label = '少阴'; changing = false; break; // 一正两反
    case 0: value = 6; label = '老阴'; changing = true; break;  // 三反
  }

  return { coins, value, label, changing };
}

/**
 * 由6条爻（从初爻到上爻）构建本卦ID
 * @param {number[]} lines - 6个值 (6/7/8/9)，索引0=初爻
 * @returns {number} hexagram id (0-63)
 */
function buildHexagramId(lines) {
  const lower = trigramIndex(lines.slice(0, 3));
  const upper = trigramIndex(lines.slice(3, 6));
  return upper * 8 + lower;
}

/**
 * 三爻组成一个经卦
 * yang=1 when value is 7 or 9; yin=0 when value is 6 or 8
 */
function trigramIndex(threeLines) {
  return threeLines.reduce((acc, v, i) => {
    const isYang = (v === 7 || v === 9);
    return acc + (isYang ? Math.pow(2, i) : 0);
  }, 0);
}

/**
 * 得变卦ID（动爻变化后）
 */
function getChangedHexagramId(lines) {
  const changed = lines.map(v => {
    if (v === 6) return 7; // 老阴变少阳
    if (v === 9) return 8; // 老阳变少阴
    return v;
  });
  return buildHexagramId(changed);
}

/**
 * 检查是否有动爻
 */
function hasChangingLines(lines) {
  return lines.some(v => v === 6 || v === 9);
}

/**
 * 获取动爻位置（1-6，从初爻到上爻）
 */
function getChangingLineIndices(lines) {
  const indices = [];
  lines.forEach((v, i) => {
    if (v === 6 || v === 9) indices.push(i + 1);
  });
  return indices;
}

/**
 * 根据爻值获取爻的显示符号
 */
function getLineSymbol(value) {
  switch (value) {
    case 6: return { symbol: '⚋', marker: '×', cls: 'line-yin line-changing', desc: '老阴 ▅▅ ▅▅ ×' };
    case 7: return { symbol: '⚊', marker: '',  cls: 'line-yang', desc: '少阳 ▅▅▅▅▅' };
    case 8: return { symbol: '⚋', marker: '',  cls: 'line-yin', desc: '少阴 ▅▅ ▅▅' };
    case 9: return { symbol: '⚊', marker: '○', cls: 'line-yang line-changing', desc: '老阳 ▅▅▅▅▅ ○' };
  }
}

/**
 * 卦象变化描述
 */
function getLineChangeDesc(v) {
  if (v === 6) return '老阴 → 少阳 (▅▅ ▅▅ → ▅▅▅▅▅)';
  if (v === 9) return '老阳 → 少阴 (▅▅▅▅▅ → ▅▅ ▅▅)';
  return null;
}
