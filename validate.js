// 오늘 조회가 필요한 종목/필드만 출력. 비어 있으면 조회하지 않는다(토큰 0).
const LEAD_DAYS = 4; // 확정공모가·확약은 청약 2~3일 전 공고. 여유 1일.
const REQ = ['price', 'lockup', 'pos'];
function due(data, todayStr) {
  const t = new Date(todayStr + 'T00:00:00');
  const out = [];
  for (const x of data.ipos) {
    if (new Date(x.sub[1] + 'T23:59:59') < t) { out.push({ name: x.name, need: ['삭제대상(청약 종료): 상장 후 시초가·종가 기록'] }); continue; }
    if (x.spac) continue;
    const startMinus = new Date(new Date(x.sub[0] + 'T00:00:00') - LEAD_DAYS * 864e5);
    if (t < startMinus) continue;
    const need = REQ.filter(k => x[k] == null);
    if (need.length) out.push({ name: x.name, src: x.src, need });
  }
  const last = data.spacRecent && data.spacRecent.length ? data.spacRecent[data.spacRecent.length - 1].listed : null;
  const upcomingSpac = data.ipos.some(x => x.spac && new Date(x.sub[1] + 'T23:59:59') >= t);
  if (upcomingSpac && (!last || (t - new Date(last)) / 864e5 > 14)) out.push({ name: 'spacRecent', need: ['최근 상장 스팩 5개 시초가·종가 갱신(마지막 ' + last + ')'] });
  return out;
}
if (typeof module !== 'undefined') module.exports = { due };
if (require.main === module) {
  const today = process.argv[2] || new Date().toISOString().slice(0, 10);
  const r = due(JSON.parse(require('fs').readFileSync(__dirname + '/data.json', 'utf8')), today);
  console.log(r.length ? JSON.stringify(r, null, 1) : `조회 필요 없음 (${today})`);
}
