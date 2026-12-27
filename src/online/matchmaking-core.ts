export type MatchMode='classic'|'battle';
export type QueueEntry={ticket:string;peerId:string;mode:MatchMode;createdAt:number};
export type QueueResult={state:'waiting';expiresAt:number}|{state:'matched';peerId:string;role:'host'|'guest';expiresAt:number}|{state:'cancelled';expiresAt:number};
export type QueueState={waiting:QueueEntry[];tickets:Record<string,QueueResult>};
export const QUEUE_TTL_MS=120_000;
export function emptyQueue():QueueState{return{waiting:[],tickets:{}}}
export function pruneQueue(state:QueueState,now:number):QueueState{
 const tickets={...state.tickets};for(const [key,value] of Object.entries(tickets))if(value.expiresAt<=now)delete tickets[key];
 const waiting=state.waiting.filter(item=>item.createdAt+QUEUE_TTL_MS>now&&tickets[item.ticket]?.state==='waiting');
 return{waiting,tickets};
}
export function enqueuePlayer(input:QueueState,entry:QueueEntry,now:number):QueueState{
 const state=pruneQueue(input,now);if(state.tickets[entry.ticket])return state;
 const duplicate=state.waiting.find(item=>item.peerId===entry.peerId);if(duplicate){state.waiting=state.waiting.filter(item=>item.ticket!==duplicate.ticket);state.tickets[duplicate.ticket]={state:'cancelled',expiresAt:now+5_000}}
 const index=state.waiting.findIndex(item=>item.mode===entry.mode&&item.peerId!==entry.peerId);
 if(index<0){state.waiting.push(entry);state.tickets[entry.ticket]={state:'waiting',expiresAt:now+QUEUE_TTL_MS};return state}
 const host=state.waiting.splice(index,1)[0];
 state.tickets[host.ticket]={state:'matched',peerId:entry.peerId,role:'host',expiresAt:now+QUEUE_TTL_MS};
 state.tickets[entry.ticket]={state:'matched',peerId:host.peerId,role:'guest',expiresAt:now+QUEUE_TTL_MS};return state;
}
export function cancelPlayer(input:QueueState,ticket:string,now:number):QueueState{
 const state=pruneQueue(input,now);
 // A late client-side abort must not overwrite a match already assigned to both players.
 if(state.tickets[ticket]?.state==='matched')return state;
 state.waiting=state.waiting.filter(item=>item.ticket!==ticket);
 state.tickets[ticket]={state:'cancelled',expiresAt:now+5_000};return state;
}
export function readTicket(input:QueueState,ticket:string,now:number):{state:QueueState;result:QueueResult|null}{
 const state=pruneQueue(input,now);return{state,result:state.tickets[ticket]??null};
}
