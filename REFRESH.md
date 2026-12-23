# 데이터 갱신 절차 (data.json)
원칙: 내용이 빠지면 안 된다. 줄이는 건 "묻는 횟수·범위"이지 "받은 내용"이 아니다.

1. `node validate.js` 실행. "조회 필요 없음"이면 조회하지 않는다(토큰 0).
2. 나온 종목·필드만 한 번에 조회한다. 38 상세 URL(`src`)이 있으면 검색하지 말고 그 주소를 직접 읽는다.
3. 질문 템플릿(표만, 설명 금지, 확인 못 한 칸은 '확인불가'):
   > <종목들>의 38커뮤니케이션(또는 DART) 기준 확정공모가|확약%|밴드내 위치(상단/상단초과/하단/하단미만)를 표로만 답해줘.
4. 응답은 자르지 않는다(`cut`, `head` 금지). 필요한 줄만 `grep 종목명`으로 고른다.
5. 값을 data.json에 넣고 `node test.js`, `node validate.js` 재실행. 비면 그 필드만 다시 조회한다.
6. 스키마: {updated,note,spacRecent:[{name,listed,open,close}],ipos:[{name,spac,rec,sub:[시작,끝],refund,bandLow,bandHigh,lead,margin,src,price?,lockup?,pos?}]}
