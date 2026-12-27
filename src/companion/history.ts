/** Historical planning layer. Events are notices/review candidates, never writes to the game. */
export const EVENT_KINDS = ['player-entry','staff-entry','club-founded','club-renamed','competition-change','sponsor-start','sponsor-end','context-change'] as const;
export type EventKind = typeof EVENT_KINDS[number];
export type HistoryEvent = {
  id:string; kind:EventKind; effectiveDate:string; subjectId:string; title:string;
  provenance:{type:'historical'|'fictional'; reference:string};
};
export type HistoryPack = { version:1; id:string; events:HistoryEvent[] };
const identifier=/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/;
function date(value:unknown): value is string {
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
  const stamp=Date.parse(value+'T00:00:00Z');
  return Number.isFinite(stamp)&&new Date(stamp).toISOString().slice(0,10)===value;
}
const isObject=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v);
const validId=(v:unknown):v is string=>typeof v==='string'&&identifier.test(v);
const bounded=(v:unknown,max:number):v is string=>typeof v==='string'&&v.trim().length>0&&v.length<=max;
export function validateHistoryPack(value:unknown):HistoryPack {
  if(!isObject(value)||value.version!==1||!validId(value.id)||!Array.isArray(value.events)||value.events.length>100_000)
    throw new Error('Invalid timeline package.');
  const ids=new Set<string>();
  const events=value.events.map(raw=>{
    if(!isObject(raw)||!validId(raw.id)||ids.has(raw.id)||!validId(raw.subjectId)||!date(raw.effectiveDate)||
      !EVENT_KINDS.includes(raw.kind as EventKind)||!bounded(raw.title,250)||!isObject(raw.provenance)||
      !['historical','fictional'].includes(String(raw.provenance.type))||!bounded(raw.provenance.reference,2048))
      throw new Error('Invalid or duplicate timeline event.');
    ids.add(raw.id);
    return {id:raw.id,kind:raw.kind,effectiveDate:raw.effectiveDate,subjectId:raw.subjectId,title:raw.title,
      provenance:{type:raw.provenance.type,reference:raw.provenance.reference}} as HistoryEvent;
  });
  events.sort((a,b)=>a.effectiveDate.localeCompare(b.effectiveDate)||a.id.localeCompare(b.id));
  return {version:1,id:value.id,events};
}
/** A snapshot interval is open on its earlier end and closed on its later end. */
export function dueEvents(pack:HistoryPack,previousDate:string,asOfDate:string,acknowledged:readonly string[]=[]): HistoryEvent[] {
  if(!date(previousDate)||!date(asOfDate)||previousDate>asOfDate) throw new Error('Invalid timeline interval.');
  const seen=new Set(acknowledged);
  return pack.events.filter(e=>previousDate<e.effectiveDate&&e.effectiveDate<=asOfDate&&!seen.has(e.id));
}
