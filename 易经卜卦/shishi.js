// 大衍筮法 (Yarrow Stalk Method) 模拟算法
// "大衍之数五十，其用四十有九。分而为二以象两，挂一以象三，
//  揲之以四以象四时，归奇于扐以象闰。"

/**
 * 模拟一次"三变"得出一爻
 * @param {boolean} verbose - 是否记录详细过程
 * @returns {{ value: number, label: string, changing: boolean, steps: object[] }}
 */
function threeChanges(verbose = false) {
  let stalks = 49; // 其用四十有九
  const steps = [];

  for (let change = 1; change <= 3; change++) {
    // 分二：随机分为左右两堆
    const left = Math.floor(Math.random() * (stalks - 1)) + 1;
    const right = stalks - left;

    // 挂一：从右堆取一根
    const held = 1;
    const rightAfterHang = right - 1;

    // 揲四：左右分别除以4取余
    const leftRem = left % 4 || 4;
    const rightRem = rightAfterHang % 4 || 4;

    // 归奇：余数之和
    const remainder = held + leftRem + rightRem; // 5 or 9 (第1变), 4 or 8 (第2/3变)

    if (verbose) {
      steps.push({ change, stalks, left, right, held, leftRem, rightRem, remainder });
    }

    stalks = stalks - remainder;
  }

  // 三变后剩余策数 ÷ 4 = 6/7/8/9
  const groupSize = stalks / 4;
  let value, label, changing;
  switch (groupSize) {
    case 6: value = 6; label = '老阴'; changing = true; break;
    case 7: value = 7; label = '少阳'; changing = false; break;
    case 8: value = 8; label = '少阴'; changing = false; break;
    case 9: value = 9; label = '老阳'; changing = true; break;
  }

  return { value, label, changing, groupSize, steps };
}

/**
 * 完整起卦：6爻 × 3变 = 18变
 * @param {boolean} verbose - 是否记录详细过程
 * @returns {{ lines: number[], details: object[] }}
 */
function fullDivination(verbose = false) {
  const lines = [];
  const details = [];
  for (let i = 0; i < 6; i++) {
    const result = threeChanges(verbose);
    lines.push(result.value);
    if (verbose) details.push(result);
  }
  return { lines, details };
}

/**
 * 三爻组成一个经卦，返回trigram索引
 */
function trigramIndex(threeLines) {
  return threeLines.reduce((acc, v, i) => {
    const isYang = (v === 7 || v === 9);
    return acc + (isYang ? Math.pow(2, i) : 0);
  }, 0);
}

/**
 * 由6条爻值构建本卦ID
 */
function buildHexagramId(lines) {
  const lower = trigramIndex(lines.slice(0, 3));
  const upper = trigramIndex(lines.slice(3, 6));
  return upper * 8 + lower;
}

/**
 * 变卦ID（动爻变化后）
 */
function getChangedHexagramId(lines) {
  const changed = lines.map(v => {
    if (v === 6) return 7;
    if (v === 9) return 8;
    return v;
  });
  return buildHexagramId(changed);
}

/**
 * 是否有动爻
 */
function hasChangingLines(lines) {
  return lines.some(v => v === 6 || v === 9);
}

/**
 * 动爻位置（1-6）
 */
function getChangingLineIndices(lines) {
  const idxs = [];
  lines.forEach((v, i) => { if (v === 6 || v === 9) idxs.push(i + 1); });
  return idxs;
}

/**
 * 爻的显示符号
 */
function getLineSymbol(value) {
  switch (value) {
    case 6: return { symbol:'⚋', marker:'×', cls:'line-yin line-changing', desc:'老阴 ▅▅ ▅▅ ×' };
    case 7: return { symbol:'⚊', marker:'',  cls:'line-yang', desc:'少阳 ▅▅▅▅▅' };
    case 8: return { symbol:'⚋', marker:'',  cls:'line-yin', desc:'少阴 ▅▅ ▅▅' };
    case 9: return { symbol:'⚊', marker:'○', cls:'line-yang line-changing', desc:'老阳 ▅▅▅▅▅ ○' };
  }
}
