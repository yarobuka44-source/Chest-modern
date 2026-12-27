export function normalizePlayerAlias(value:unknown):string{
 if(typeof value!=='string')return '';
 const clean=value.replace(/[\u0000-\u001F\u007F]/g,' ').replace(/\s+/g,' ').trim();
 return Array.from(clean).slice(0,24).join('');
}
export function getPlayerDisplayName(value:unknown):string{
 return normalizePlayerAlias(value)||'YARO PLAYER';
}
