export type FriendRoomRole='host'|'guest';
export type FriendRoomRetryTarget={role:FriendRoomRole;code:string;quickMatch:boolean};

/** Public matches must always create a fresh peer identity and re-enter the public queue. */
export function getFriendRoomRetryTarget(
 role:FriendRoomRole|null,
 code:string,
 wasQuickMatch:boolean
):FriendRoomRetryTarget{
 if(wasQuickMatch)return{role:'host',code:'',quickMatch:true};
 const nextRole=role??'guest';
 return{role:nextRole,code:nextRole==='host'?'':code,quickMatch:false};
}
