import type { ChessStats } from './stats';
import { styles } from '../styles/catalog';
import { getQueenHero } from './queen-heroes';
export type HeroProgress={id:string;name:string;epithet:string;styleId:string;styleName:string;matches:number;mastery:number};
export type Achievement={id:string;title:string;description:string;unlocked:boolean;progress:number;target:number};
export type CollectionProgress={xp:number;level:number;nextLevelXp:number;heroes:HeroProgress[];achievements:Achievement[]};
export function getCollectionProgress(stats:ChessStats):CollectionProgress {
 const history=stats.history,wins=history.filter(x=>x.outcome==='win').length,battle=history.filter(x=>x.mode==='battle').length,friend=history.filter(x=>x.opponent==='friend').length;
 const stylesUsed=new Set(history.map(x=>x.styleId).filter((x):x is string=>!!x));
 let streak=0;for(const item of history){if(item.outcome!=='win')break;streak++}
 const achievements:Achievement[]=[
  {id:'first-match',title:'First Steps',description:'Finish your first match.',unlocked:history.length>=1,progress:Math.min(history.length,1),target:1},
  {id:'first-win',title:'First Victory',description:'Win a Bot or Friend match.',unlocked:wins>=1,progress:Math.min(wins,1),target:1},
  {id:'battle-ready',title:'Battle Tested',description:'Complete 3 Battle Mode matches.',unlocked:battle>=3,progress:Math.min(battle,3),target:3},
  {id:'friend-challenger',title:'Friend Challenger',description:'Complete 3 online friend matches.',unlocked:friend>=3,progress:Math.min(friend,3),target:3},
  {id:'hot-streak',title:'On Fire',description:'Win 3 personal matches in a row.',unlocked:streak>=3,progress:Math.min(streak,3),target:3},
  {id:'style-explorer',title:'Style Explorer',description:'Play with 3 different Queen styles.',unlocked:stylesUsed.size>=3,progress:Math.min(stylesUsed.size,3),target:3}
 ];
 const heroes=styles.map(style=>{const hero=getQueenHero(style),matches=history.filter(x=>x.styleId===style.id).length;return {id:hero.id,name:hero.name,epithet:hero.epithet,styleId:style.id,styleName:style.name,matches,mastery:Math.min(5,matches)}});
 const xp=history.length*100+wins*50,level=Math.floor(xp/500)+1;
 return {xp,level,nextLevelXp:500-(xp%500),heroes,achievements};
}
