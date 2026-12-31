// Usage: node gpt/ai_deck_cli.mjs race 펭귄 물 123 registered
//          node gpt/ai_deck_cli.mjs aff 미스트캐슬 물 123 all
//          node gpt/ai_deck_cli.mjs mixed 잡덱 물,숲 123 registered
import fs from 'node:fs';
import {createBuilder,validateDeck} from './ai_deck_builder.mjs';
const [kind,tag,colors,seed='20261227',poolMode='registered']=process.argv.slice(2);
if(!['race','aff','attribute','mixed'].includes(kind)||!tag||!colors)throw Error('usage: kind tag attributes seed registered|all');
const attrs=colors.split(',');
if(new Set(attrs).size!==attrs.length||attrs.length>2||attrs.some(a=>!['불','물','숲','암흑','빛','대지','금속'].includes(a)))throw Error('one or two distinct attributes required');
if(!Number.isSafeInteger(+seed))throw Error('seed must be integer');
const read=n=>JSON.parse(fs.readFileSync(new URL('../engine/data/'+n+'.json',import.meta.url)));
const cards=read('cards'),effects=read('effects'),decks=read('decks');
const profile={key:'custom-'+kind+'-'+seed,kind,tag,attrs};
const builder=createBuilder(cards,effects,decks,{poolMode});
let deck;
for(let offset=0;offset<12&&!deck;offset++){try{deck=builder.build(profile,+seed+offset);}catch(e){if(offset===11)throw e;}}
validateDeck(deck,cards,profile);
console.log(JSON.stringify({profile,poolMode,deck},null,2));
