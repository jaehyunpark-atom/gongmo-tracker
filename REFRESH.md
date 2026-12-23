# 데이터 갱신 절차 (data.json)
스크립트로 38커뮤니케이션을 읽지 않음(파이썬 TLS 접속이 차단됨). 브라우저형 조회(Aside/Firecrawl)로 한 번에 묻는다.
질문 템플릿(한 번에, 표만 요청):
> 오늘 기준 일반청약 중이거나 2주 안에 청약하는 공모주를 38커뮤니케이션과 DART에서 찾아 종목명|스팩여부|수요예측일|청약일|환불일|밴드|확정공모가|확약%|증거금률 표로만 답해줘. 설명 금지, 확인불가는 '확인불가'.
수요예측이 끝난 종목만 확정공모가(price)·확약(lockup)·밴드 위치(pos: top/over/low/below)를 채운다. 스팩은 최근 상장 5개 시초가/종가를 spacRecent에 둔다.
스키마: {updated,note,spacRecent:[{name,listed,open,close}],ipos:[{name,spac,rec,sub:[시작,끝],refund,bandLow,bandHigh,lead,margin,src,price?,lockup?,pos?}]}
