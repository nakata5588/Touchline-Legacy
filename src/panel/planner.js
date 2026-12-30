export const shapes = {
  '4-3-3': [['EE','PL','ED'],['MC','MDC','MC'],['DE','DC','DC','DD'],['GR']],
  '4-4-2': [['PL','PL'],['ME','MC','MC','MD'],['DE','DC','DC','DD'],['GR']],
  '4-2-3-1': [['PL'],['EE','MO','ED'],['MDC','MDC'],['DE','DC','DC','DD'],['GR']],
  '3-5-2': [['PL','PL'],['AE','MC','MDC','MC','AD'],['DC','DC','DC'],['GR']]
};
export const fold=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim();
export const label=p=>p.commonName||p.fullName;
// A guarded local hint, never a global player ID. Do not join by name only.
export const identity=p=>JSON.stringify([p.staffRow,p.fullName,p.commonName]);
export const scope=(file,season)=>JSON.stringify(['touchline-v1',file,season]);
export function place(slots,i,id) {
  const next=slots.slice();
  const old=next.indexOf(id);
  if(id && old>=0)next[old]=next[i];
  next[i]=id;
  return next;
}
export function reconcile(slots,players) {
  const ids=new Set(players.map(identity));
  return Array.from({length:11},(_,i)=>ids.delete(slots[i])?slots[i]:null);
}
export function changes(previous,players) {
  const before=new Set(previous.map(identity)), now=new Set(players.map(identity));
  return {added:players.filter(p=>!before.has(identity(p))), absent:previous.filter(p=>!now.has(identity(p)))};
}
