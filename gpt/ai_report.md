# 컴퓨터 상대 비교

새 AI가 240판 중 165승 75패(68.75%)를 기록했다. 선공은 78승 42패(65%), 후공은 87승 33패(72.5%)였다. 무승부, 예외, 진행 한도 초과는 없었다. Node v24.24.0에서 실행했다. `engine/ai.js`는 그대로 두었다.

## 선택이 달라지는 상황

- `engine/game.js` battle과 fight가 전투를 강제한다. 개별 공격 취소 행동은 없다. 상대 앞 유닛의 공격력에 죽고 처치도 못 할 소환 후보를 기존 playTurn은 레벨 순으로 앞에 놓는다. 새 choose는 코인 평균을 반영한 공격과 방어·체력을 비교해 감점하고 뒤에 배치한다. 앞칸은 마법이 먼저 발동할 여지를 남긴다.
- 다음 턴에는 fillSoul이 남은 소울을 교체한다. 예전에는 지형이 막혀도 셔플하지 않고 다음 유지비가 생산량보다 큰 유닛도 우선했다. 새 AI는 유지비 초과분을 감점하고 초반에 소환이 막히면 라이프와 핸드 수를 보고 셔플한다.
- 기존 AI는 첫 합법 마법을 놓는다. 예를 들어 방어 때 상대가 공격 유닛을 하나도 놓지 않은 경우에는 새 AI가 마법을 보류한다. 효과 행 전체가 빈 진영의 유닛만 요구할 때도 보류한다.
- 기존 AI도 히어로와 섀도우를 쓴다. 다만 유닛·장비·마법에 먼저 소울을 쓰고 같은 섀도우는 한 번만 쓴다. 새 AI는 소울 히어로를 소환 전에 평가하고 전투 상대가 있을 때 능력치 펌핑을 두 번까지 검토한다. 실제 비용과 사용 가능 여부는 매 행동 뒤 다시 조회한다.
- 상대는 공개 필드의 유닛만 평가한다. 상대 핸드, 덱, 뒷면 마법·인첸트 내용, 미래 난수는 읽지 않는다. act가 판을 진행한다. 준비 40행동에서 ready를 선택한다.

## 재현

저장소 루트에서 다음 코드를 `node --input-type=module`로 실행한다. 측정은 아래 판 번호 j를 4로 나눈 나머지별로 프로세스를 나눴다. decks.json 첫 120개를 순서대로 양쪽에 동일하게 주고 같은 시드로 AI 자리만 바꿨다. 덱 선발용 규칙 검사는 별도다.

```js
import { readFileSync } from 'node:fs'
import { newGame, actor } from './engine/game.js'
import { playTurn as old } from './engine/ai.js'
import { playTurn as next } from './gpt/ai_v2.js'
const db = Object.fromEntries(['cards','effects','abilities','decks'].map(k =>
  [k, JSON.parse(readFileSync('engine/data/'+k+'.json'))]))
for(let j=0;j<240;j++){
  const i=j>>1, side=j%2, d=db.decks[i].cards.flatMap(([id,n])=>Array(n).fill(id))
  const s=newGame({...db,decks:[d,d],seed:44000+i}), first=s.attacker
  for(let k=0;k<400 && s.phase!=='over';k++) (actor(s)===side?next:old)(s)
  if(s.phase!=='over') throw Error('진행 한도 '+j)
  console.log(j,side===first?'선공':'후공',s.winner===side?'승':'패')
}
```

효과 조건, 코인 기호, 실제 반격 예외를 전부 모의하지는 않는다. 상대가 방어 준비 중에 새로 놓을 유닛도 예측하지 못한다. 다른 덱 조합과 사람 상대의 승률은 모르겠음.
