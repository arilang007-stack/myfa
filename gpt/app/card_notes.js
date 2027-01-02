// Player-facing supplementary notes, imported from the user-provided card DB.
// No effect classification, action validation, or calculation here.
const verifiedSkill = {
  '용맹공격':'자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.'
};
// Historical service notices are not part of the current battle rules.
// Apply at display time only; keep raw DB and mixed gameplay explanations intact.
const obsoleteNoticeLines=[
  /^※ 홈페이지 이미지 오류가 이후 갱신될 예정/,
  /^.+ 카드는 \d{4}년 \d+월 \d+일.*정기점검전까지만 판매됩니다\.$/,
  /^: 자세한 내용의 확인하시려면 고객센터나 홈페이지/,
  /^▶ 해당 카드는 2005년 1월 .*공지와 함께 \[판매가능\]/,
  /^- 작은 이미지 오타가 .*수정될 예정/,
  /^※ \d+월 \d+일 현재 .*다음주 업데이트 때 수정될 예정/,
  /^이후 수정될 예정이오니 이용에 참고 부탁드립니다\.$/,
  /^-+\d+월 \d+일 카드 버그 공지-+$/,
  /^-{10,}$/,
  /^◈ \d+월 \d+일 현재 .*수정될 예정.*죄송합니다\.$/,
  /^※ \d{4}-\d+-\d+ .*게임이 멈추는 버그가 발견되어.*공지사항을 참고 바랍니다\.$/,
  /^※ \d{4}년 \d+월 \d+일.*마법 효과의 오타가 발견되어 사전 안내/,
  /^※ 환상봉인 스킬 부여는 .*정기점검시간/,
  /^※ 사용수량 오류가 .*수정될 예정/,
  /^※ 혼란이 없도록 좀더 명확하게 설명을 바꾸니 참고 바랍니다/,
  /^▶ 해당 카드의 명칭은 .*카드명이 변경되었음을 안내드립니다/,
  /^\(게임내 특이사항과 일치하지 않았던 홈페이지 오타 수정/,
  /^\(잘못 안내된 설명이 수정되었습니다\./,
  /^★+\s*현재 .*랭크 섀도우가 .*버그가 있습니다\. 다음주 수정될 예정/,
];
export function stripHistoricalNotices(raw=''){
  return raw.split(/\r?\n/).map(s=>s.trim()).filter(s=>!obsoleteNoticeLines.some(p=>p.test(s)))
    .map(s=>s
      .replace(/^- 아이템 빌드업으로 추가된 LP 추가 기능은 .*리콜로 삭제되었음을 안내해 드립니다\.$/,'- 아이템 빌드업의 LP 추가 기능은 적용되지 않습니다.')
      .replace(/^※ 추가 효과 텍스트 오타안내 : /,'※ 추가 효과의 대상 정정: ')
      .replace(/^※ 소속에 오타가 발생하여 사전 공지 후 (.+?) 소속으로 변경되었음을 안내드립니다\..*고객센터로 문의.*$/,'※ 해당 카드의 소속은 [$1]입니다.')
      .replace(/(▶ 해당 카드의 소속은 \[[^\]]+\]입니다\.).*고객센터로 문의.*$/,'$1')
      .replace(/ 오해 없으시길 바랍니다\. \(\d{4}-\d+-\d+ \d+:\d+\)$/,'.')
      .replace(/아니니\.$/,'아닙니다.')
      .replace(/, 패치로 인해 변경될 수 있습니다\.$/,'.')
      .replace(/ 혼란을 겪으실 수 있는 내용이라 이렇게 안내드립니다\.$/,''))
    .filter(Boolean).join('\n');
}

export function cardNoteLines(card, entry) {
  const [ability='', partner='', affinity='']=entry||[];
  let note=stripHistoricalNotices(ability);
  // Legacy DB tutorial text described a PC double-click and the old HUD.
  // Preserve source notes; adapt only the known terrain tutorial sentences.
  if(card?.t==='L'){
    note=note
      .replace(/1LP가 있는 경우 핸드에 있는 해당지형을 더블클릭하여 소울을 확보할 수 있습니다\./g,'배치에 필요한 LP·소울 조건을 충족하면 핸드에서 두 번 터치하거나 내 지형 영역으로 끌어 배치할 수 있습니다.')
      .replace(/보유LP는 게임 내 자신의 아이디 밑의 정보창에서 확인할 수 있습니다\./g,'보유 LP는 대전 화면 상단의 내 정보에서 확인할 수 있습니다.');
  }
  // The supplied terrain notes spell out a rainbow and omit the metal numeral.
  // Only normalize the known seven-colour expression when the printed DB agrees.
  const colors=['암흑','불','물','숲','금속','대지','빛'];
  if(card?.t==='L'&&card.ps?.includes('무지개1')&&colors.every(k=>card.prod?.a?.[k]===1)){
    note=note.replace(/7유소울\(암흑1\+불1\+물1\+숲1\+금속1?\+대지1\+빛1\)/g,'무지개1(7속성 각각 1)');
  }
  const skill=card?.sk;
  if(skill&&verifiedSkill[skill]&&!note.includes(skill))note=skill+' : '+verifiedSkill[skill]+(note?'\n'+note:'');
  if(skill&&note.startsWith(skill+'\n'))note=skill+' : '+note.slice(skill.length+1);
  // A portion of the CSV packs bullets and directional synergy into one line.
  // Split only known visual separators, leaving numerical values untouched.
  note=note.replace(/([^\n])([▶☆])/g,'$1\n$2')
    .replace(/([^\n])\s*★(?=\s*[가-힣][가-힣 ]{1,11}(?:\([^)\n]*\))?\s*[:：])/g,'$1\n★')   // 한 줄에 이어 적힌 기술 설명을 나눔
    .replace(/([▶☆]\s*상성효과)\s*:\s*\.?\s*/g,'$1\n')
    .replace(/\.(?=[가-힣A-Za-z][^\n.:]{0,44}\s*→)/g,'\n')
    .replace(/\b((?:AP|DP|HP)(?:\/(?:AP|DP|HP))+)([+-]\d+)/g,(_,keys,change)=>keys.split('/').map(k=>k+change).join(', '));
  if(partner&&!note.includes(partner))note+=(note?'\n':'')+'▶ 상성카드 : '+partner;
  if(affinity&&!ability.includes(affinity))note+=(note?'\n':'')+'▶ 상성효과\n'+affinity;
  return note.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
}
