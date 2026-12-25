// "아군 핸드/필드에 ○○이 가장 많으면": 원작은 종족은 종족끼리, 소속은 소속끼리 세어 가장 많은 것을 고르고, 같은 수면 번호가 앞인 쪽
const RACE = '골렘 독 뱀파이어 일루젼 휴먼 엔젤 크리처 놀 버드 좀비 고스트 스켈톤 머미 섀도우 아티팩트 몬스터 하피 고블린 그리핀 나이트메어 데몬 드래곤 드워프 라이노 라이언 라이칸스롭 래빗 렛 리자드 마리오네트 마린 머메이드 머슈룸 뮤턴트 호드 오우거 미어캣 배트 버그 비스트 셀 스네이크 스콜피온 스파이더 스피릿 슬라임 아바타 아이 애니멀 마스터 앤트 에이프 에카마엘 엘레멘탈 엘프 오크 와이번 웜 유니콘 자르 자이언트 지니 카우 캣 캥거루 켄타우르스 터틀 트리언트 페어리 머신 펭귄 폭스 프로그 플랜트 피닉스 호크맨 샤크 노페이스 폭염족 위레브 지저인 뇌광인'.split(' ');
const AFF = '조커 루나틱 노블 나이트 네크로멘서 비슐로 농트 드루이드 레인져 로드 리더 리빙 리퍼 마법학교 그레미어 머시너리 다크로어 모르토카 연합국 샌디언 뮬도다 미스트캐슬 크룩스교국 버서커 브로커 블라토브 빛바람용병단 사막왕국 산타클로스 샌드 샤른토 샤먼 서번트 세알요새 세일러 소드맨 솔져 스컬윙 스콜라 아스크긴 스토커 스튜던트 로그 아르슬만 아베마할즈 아처 어드바이저 북쪽바다 에카마엘 엔지니어 워리어 위자드 위치 이레제 칭고르 콜렉터 남쪽바다 클레릭 클레제스츄악 테이머 트레져헌터 트윙클 파소에 프리스트 마르힐라 에쿠보브 플레어 플로에모크 파이레트 카핀 헌터 헬시리온 가드 갬블러 길단 혼고에 라티노반 위나라 촉나라 오나라 군웅 폴라베어스 캐논슈터즈'.split(' ');
export function mostOf(defs, f, strict) {   // strict: 같은 수가 있으면 안 됨
  const hit = defs.find(f); if (!hit) return false;
  const all = v => k => defs.every(d => (d[k] === v(k)) === !!f(d)), src = String(f), k = /\.aff\b/.test(src) && !/\.race\b/.test(src) ? 'aff' : /\.race\b/.test(src) && !/\.aff\b/.test(src) ? 'race' : all(q => hit[q])('aff') && AFF.includes(hit.aff) ? 'aff' : 'race', O = k === 'aff' ? AFF : RACE;
  const C = {}; for (const d of defs) if (d[k] && d[k] !== '없음') C[d[k]] = (C[d[k]] || 0) + 1;
  const no = v => (O.indexOf(v) < 0 ? 999 : O.indexOf(v));
  if (strict && Object.values(C).filter(n => n === C[hit[k]]).length > 1) return false;
  return Object.keys(C).sort((a, b) => C[b] - C[a] || no(a) - no(b))[0] === hit[k];
}
