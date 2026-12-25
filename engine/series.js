// 서먼레전드·패황의발호: 상대 준비턴에 남은 소울로 장착할 시리즈 아이템 결정 (사용자 확정 12-23). 0개·8개 이상은 없음
const LEGEND = ['전설의반지', '전설의검', '전설의방패', '전설의갑옷', '전설의왕관', '전설의신발', '전설의목걸이'];   // 전반·전검·전방·전갑·전왕·전신·전목
const PAWANG = ['패황의망토', '패황의갑주', '패황의대부', '패황의투구', '패황의철장갑', '패황의석궁', '패황의전투마'];   // 12-26 원작 확인(전에 쓰던 순서와 다름)
const pick = L => x => L[(x.foe.soul?.t || 0) - 1] || null;
export const legendName = pick(LEGEND);
export const pawangName = pick(PAWANG);
