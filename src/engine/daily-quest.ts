import type {MatchRecord} from './stats';

export type DailyQuestKind='finish-match'|'battle-match'|'friend-match';
export type DailyQuest={date:string;kind:DailyQuestKind;title:string;description:string;progress:number;target:1;completed:boolean};

const localDateKey=(date:Date)=>[
 date.getFullYear(),
 String(date.getMonth()+1).padStart(2,'0'),
 String(date.getDate()).padStart(2,'0')
].join('-');

export function getDailyQuest(history:MatchRecord[],now=new Date()):DailyQuest{
 const date=localDateKey(now);
 const day=Math.floor(Date.UTC(now.getFullYear(),now.getMonth(),now.getDate())/86_400_000);
 const kinds:DailyQuestKind[]=['finish-match','battle-match','friend-match'];
 const kind=kinds[((day%kinds.length)+kinds.length)%kinds.length];
 const todays=history.filter(item=>{
  const parsed=new Date(item.date);
  return Number.isFinite(parsed.getTime())&&localDateKey(parsed)===date;
 });
 const progress=todays.filter(item=>kind==='finish-match'||(kind==='battle-match'&&item.mode==='battle')||(kind==='friend-match'&&item.opponent==='friend')).length;
 const details:Record<DailyQuestKind,{title:string;description:string}>={
  'finish-match':{title:'Daily Challenger',description:'Finish any chess match today.'},
  'battle-match':{title:'Battle Trial',description:'Complete a Battle Mode match today.'},
  'friend-match':{title:'Rival Connection',description:'Complete a Friend Room match today.'}
 };
 return{date,kind,...details[kind],progress:Math.min(1,progress),target:1,completed:progress>0};
}
