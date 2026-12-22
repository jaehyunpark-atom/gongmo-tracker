// 공모주 판정 로직 (v10 초안). 투자 권유 아님.
const FEE = 2000; // 청약 수수료(원), 증권사별로 다름
const EXPECT_RET = 0.25; // 시초가 수익률 보수적 가정(2025 중앙값 +51~75%의 하위 구간), shortcut: 2026 데이터로 재보정

function median(a) {
  if (!a.length) return null;
  const s = [...a].sort((x, y) => x - y);
  const m = s.length >> 1;
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

// e: {kind:'spac'|'ipo', price, lockup(%), pos:'over'|'top'|'low'|'below', shares(균등 예상주수), freeIfNone(bool)}
function judge(e, history = []) {
  const why = [];
  const price = Number(e.price), shares = Number(e.shares) || 1;
  if (!(price > 0)) return { verdict: '입력필요', why: ['공모가를 입력하세요'] };

  if (e.kind === 'spac') {
    const recent = history.filter(h => h.kind === 'spac' && h.openRet != null).slice(-3).map(h => h.openRet);
    if (recent.length >= 3 && median(recent) < 0.05) {
      return { verdict: '보류', why: ['최근 스팩 3개 시초가 수익률 중앙값이 5% 미만(시장 식음)'] };
    }
    why.push('스팩: 균등 청약 기본, 상장일 안에 청산');
  } else {
    if (Number(e.lockup) < 10) return { verdict: '제외', why: ['확약 10% 미만 (상장일 종가 공모가 하회 43%)'] };
    if (e.pos === 'low' || e.pos === 'below') return { verdict: '제외', why: ['공모가 밴드 하단 이하 확정'] };
    why.push(Number(e.lockup) >= 30 ? '확약 30% 이상: 우선 대상' : '확약 10~29%: 보통');
    if (e.pos === 'over') why.push('밴드 상단 초과 확정: 상장일 후 약세 경향, 비례는 금지');
  }
  const gain = price * EXPECT_RET * shares;
  const fee = e.freeIfNone ? FEE * 0.5 : FEE; // 미배정 면제면 평균적으로 수수료 부담 절반 가정, shortcut
  if (gain < fee) return { verdict: '제외', why: [...why, `기대이익 ${Math.round(gain)}원 < 수수료 ${fee}원`] };
  return { verdict: '청약', why: [...why, `기대이익 약 ${Math.round(gain)}원 (수수료 ${fee}원 이상)`] };
}

// h: [{name, kind, price, shares, open, status:'done'|'skip'}] 결과 기록. 순서는 입력순.
function summarize(h) {
  const done = h.filter(x => x.status === 'done' && x.open > 0 && x.price > 0).map(x => {
    const ret = x.open / x.price - 1;
    return { ...x, openRet: ret, net: (x.open - x.price) * x.shares - FEE };
  });
  const last10 = done.slice(-10).map(x => x.openRet);
  const m10 = median(last10);
  return {
    n: done.length,
    positive: done.filter(x => x.net > 0).length,
    totalNet: done.reduce((s, x) => s + x.net, 0),
    median10: m10,
    stop: m10 == null ? null : m10 < 0 ? '균등도 중지' : m10 < 0.1 ? '비례 중지' : null,
    gatePass: done.length >= 20 && done.filter(x => x.net > 0).length / done.length >= 0.7,
    done,
  };
}

if (typeof module !== 'undefined') module.exports = { judge, summarize, median };
