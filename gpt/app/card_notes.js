// Player-facing supplementary notes, imported from the user-provided card DB.
// No effect classification, action validation, or calculation here.
const verifiedSkill = {
  '용맹공격':'자신보다 높거나 같은 레벨을 공격시 자신의 AP+1.'
};
export function cardNoteLines(card, entry) {
  const [ability='', partner='', affinity='']=entry||[];
  let note=ability.trim();
  const skill=card?.sk;
  if(skill&&verifiedSkill[skill]&&!note.includes(skill))note=skill+' : '+verifiedSkill[skill]+(note?'\n'+note:'');
  if(skill&&note.startsWith(skill+'\n'))note=skill+' : '+note.slice(skill.length+1);
  // A portion of the CSV packs bullets and directional synergy into one line.
  // Split only known visual separators, leaving numerical values untouched.
  note=note.replace(/([^\n])([▶☆])/g,'$1\n$2')
    .replace(/([▶☆]\s*상성효과)\s*:\s*\.?\s*/g,'$1\n')
    .replace(/\.(?=[가-힣A-Za-z][^\n.:]{0,44}\s*→)/g,'\n')
    .replace(/\b((?:AP|DP|HP)(?:\/(?:AP|DP|HP))+)([+-]\d+)/g,(_,keys,change)=>keys.split('/').map(k=>k+change).join(', '));
  if(partner&&!note.includes(partner))note+=(note?'\n':'')+'▶ 상성카드 : '+partner;
  if(affinity&&!ability.includes(affinity))note+=(note?'\n':'')+'▶ 상성효과\n'+affinity;
  return note.split(/\r?\n/).map(s=>s.trim()).filter(Boolean);
}
