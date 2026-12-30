import { open, type FileHandle } from 'node:fs/promises';

// Structural format reference: Bosman tools/save/savfile.py (container documentation).
// Implemented independently in TypeScript. No member contents are exported or written.
const DIRECTORY_BYTES = 268012;
const ENTRY_BYTES = 268;
const MAX_ENTRIES = 1000;
const MAX_METADATA = 1024 * 1024;
type Member = { name: string; offset: number; size: number; storedSize: number };
export type SaveInspection = {
  containerVersion: number; compression: 'stored' | 'compressed'; bytes: number;
  members: number; season: { startYear: number; changingRules: boolean } | null;
  bosmanVersion: string | null; realRegens: boolean | null; inflation: boolean | null; firstSeasonTickets: boolean | null; noDividends: boolean | null; fitnessFix: boolean | null; managersRetireLater: boolean | null; managerStyleFix: boolean | null; regenFreshSkills: boolean | null; regenFixes: boolean | null; presentData: string[]; warnings: string[];
};

async function readExact(file: FileHandle, offset: number, length: number): Promise<Buffer> {
  const output = Buffer.alloc(length);
  let progress = 0;
  while (progress < length) {
    const { bytesRead } = await file.read(output, progress, length - progress, offset + progress);
    if (!bytesRead) throw new Error('Save ended unexpectedly.');
    progress += bytesRead;
  }
  return output;
}
function memberName(bytes: Buffer): string {
  const zero = bytes.indexOf(0);
  if (zero <= 0) throw new Error('Invalid member name.');
  // The actual 0.9.0 sample uses UTF-8 names. Fall back to byte-preserving legacy names.
  const text = bytes.subarray(0, zero);
  let label: string;
  try { label = new TextDecoder('utf-8', { fatal: true }).decode(text); }
  catch { label = text.toString('latin1'); }
  if (/[\x00-\x1f\x7f]/.test(label)) throw new Error('Invalid member name.');
  return label;
}
function directory(header: Buffer, fileSize: number): {version:number; compressed:boolean; rows:Member[]} {
  const version = header.readUInt32LE(0);
  const count = header.readUInt32LE(8);
  if (![1,2,3,4].includes(version) || count < 1 || count > MAX_ENTRIES)
    throw new Error('Unsupported or invalid CM save container.');
  const compressed = version === 2 || version === 4;
  const names = new Set<string>();
  const entries = Array.from({length:count}, (_, index) => {
    const row = 12 + index * ENTRY_BYTES;
    const offset = header.readUInt32LE(row);
    const size = header.readUInt32LE(row+4);
    const name = memberName(header.subarray(row+8, row+ENTRY_BYTES));
    const key = name.toLowerCase();
    if (names.has(key) || offset < DIRECTORY_BYTES || offset > fileSize)
      throw new Error('Invalid or duplicate save member.');
    names.add(key);
    return {name,offset,size,storedSize:0};
  }).sort((a,b)=>a.offset-b.offset);
  for (let i=0;i<entries.length;i++) {
    const row=entries[i], end=entries[i+1]?.offset ?? fileSize;
    row.storedSize=end-row.offset;
    if (row.storedSize<0 || (row.size>0 && row.storedSize===0) ||
        (!compressed && row.size>row.storedSize)) throw new Error('Overlapping or truncated save member.');
  }
  return {version,compressed,rows:entries};
}
// Bounded run decoding; callers define strict limits for each selected data record.
function decodeRuns(input: Buffer, length: number): Buffer {
  const result = Buffer.alloc(length);
  let source=0, target=0;
  while(target<length) {
    if(source>=input.length) throw new Error('Truncated compressed metadata.');
    const prefix=input[source++];
    if(prefix<=0x80) result[target++]=prefix;
    else {
      const run=prefix-0x80;
      if(source>=input.length || run>length-target) throw new Error('Invalid metadata run.');
      result.fill(input[source++],target,target+run);
      target+=run;
    }
  }
  return result;
}
async function metadata(file: FileHandle, entry: Member, compressed: boolean): Promise<Buffer> {
  if(entry.size>MAX_METADATA || entry.storedSize>MAX_METADATA*2) throw new Error('Metadata exceeds safe read limit.');
  const data = await readExact(file,entry.offset,compressed?entry.storedSize:entry.size);
  return compressed?decodeRuns(data,entry.size):data;
}
function seasonMetadata(data: Buffer): SaveInspection['season'] {
  if(data.length<16 || ![1,2].includes(data.readUInt32LE(0)) || data.readUInt32LE(4)!==data.length)
    throw new Error('Unrecognized season metadata version or length.');
  const startYear=data.readUInt32LE(8), rules=data.readUInt32LE(12);
  if(startYear<1900||startYear>2200||rules>1) throw new Error('Invalid season metadata.');
  return {startYear,changingRules:rules===1};
}
function releaseMetadata(data: Buffer): string {
  // Observed metadata marker in the actual 0.9.0 test save; fail closed if the record changes.
  if(data.length!==44 || data.readUInt32LE(0)!==1 || data.readUInt32LE(4)!==44)
    throw new Error('Unrecognized release metadata.');
  const version=data.subarray(12).toString('ascii').split('\0',1)[0];
  if(!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Unrecognized release version.');
  return version;
}

export async function inspectSave(path: string): Promise<SaveInspection> {
  const file=await open(path,'r');
  try {
    const before=await file.stat();
    if(!before.isFile() || before.size<DIRECTORY_BYTES) throw new Error('Not a complete save container.');
    const {version,compressed,rows}=directory(await readExact(file,0,DIRECTORY_BYTES),before.size);
    const lookup=new Map(rows.map(row=>[row.name.toLowerCase(),row]));
    const out:SaveInspection={containerVersion:version,compression:compressed?'compressed':'stored',bytes:before.size,
      members:rows.length,season:null,bosmanVersion:null,realRegens:null,inflation:null,firstSeasonTickets:null,noDividends:null,fitnessFix:null,managersRetireLater:null,managerStyleFix:null,regenFreshSkills:null,regenFixes:null,presentData:[],warnings:[]};
    for(const [name,label] of [['staff.dat','staff'],['player.dat','players'],['club.dat','clubs'],['club_comp.dat','competitions'],
      ['human_manager.dat','manager'],['fixtures_#.tmp.parts','fixtures (merged)'],['player stats history.tmp','player history']]) {
      if(lookup.has(name)) out.presentData.push(label);
    }
    const season=lookup.get('bosman_season.dat');
    if(season) {
      try { out.season=seasonMetadata(await metadata(file,season,compressed)); }
      catch(e) { out.warnings.push(String(e instanceof Error?e.message:e)); }
    } else out.warnings.push('No Bosman season metadata; start year not inferred.');
    const schema=lookup.get('bosman_schema.dat');
    if(schema) {
      try { out.bosmanVersion=releaseMetadata(await metadata(file,schema,compressed)); }
      catch(e) { out.warnings.push(String(e instanceof Error?e.message:e)); }
    } else out.warnings.push('No Bosman release metadata.');
    // Published v1 rules layout: 8-byte header and 128 rule slots.
    // 0.9.0 is a candidate for this layout. A missing marker is not a negative result.
    const rules=lookup.get('bosman_rules.dat');
    if(rules && ['0.8.16','0.9.0'].includes(out.bosmanVersion??'')) {
      try {
        const bytes=await metadata(file,rules,compressed);
        if(bytes.length===136 && bytes.readUInt32LE(0)===1 && bytes.readUInt32LE(4)===136) {
          const realPlayers=bytes[8+41];
          if(realPlayers===0||realPlayers===1)out.realRegens=realPlayers===1;
          const inflation=bytes[8+70];
          if(inflation===0||inflation===1)out.inflation=inflation===1;
          // These were located by comparing pairs of new 0.9.0 careers that differ only in one rule.
          const tickets=bytes[8+71];
          if(tickets===0||tickets===1)out.firstSeasonTickets=tickets===1;
          const dividends=bytes[8+72];
          if(dividends===0||dividends===1)out.noDividends=dividends===1;
          const fitness=bytes[8+61];
          if(fitness===0||fitness===1)out.fitnessFix=fitness===1;
          const retireLater=bytes[8+35];
          if(retireLater===0||retireLater===1)out.managersRetireLater=retireLater===1;
          const styleFix=bytes[8+90];
          if(styleFix===0||styleFix===1)out.managerStyleFix=styleFix===1;
          const freshSkills=bytes[8+43];
          if(freshSkills===0||freshSkills===1)out.regenFreshSkills=freshSkills===1;
          const regenFixes=bytes[8+31];
          if(regenFixes===0||regenFixes===1)out.regenFixes=regenFixes===1;
        }
      } catch { /* Leave unrecognised data unknown. */ }
      if(out.realRegens===null)out.warnings.push('Unrecognised rule settings. Check Real Regens in the game.');
    }
    const after=await file.stat();
    if(before.size!==after.size || before.mtimeMs!==after.mtimeMs) throw new Error('Save changed during inspection; retry after saving finishes.');
    return out;
  } finally { await file.close(); }
}

export type SquadSnapshot = {
  club: string; clubRow: number; players: { staffRow: number; fullName: string; commonName: string|null }[];
  unresolvedReferences: number; warnings: string[];
};
const CLUB_WIDTH=581, STAFF_WIDTH=110, NAME_WIDTH=60;
const TABLE_LIMIT=32*1024*1024;
const cp1252=new TextDecoder('windows-1252');
const nameText=(data:Buffer)=>cp1252.decode(data.subarray(0,data.indexOf(0)>=0?data.indexOf(0):data.length)).trim();
const normalized=(name:string)=>name.trim().toLocaleLowerCase('en');
async function selectedTable(file:FileHandle, lookup:Map<string,Member>, name:string, compressed:boolean, limit=TABLE_LIMIT):Promise<Buffer> {
  const part=lookup.get(name);
  if(!part)throw new Error('Required save table is missing: '+name);
  if(part.size>limit || (compressed&&part.storedSize>2*limit))throw new Error('Save table exceeds read limit: '+name);
  const bytes=await readExact(file,part.offset,compressed?part.storedSize:part.size);
  return compressed?decodeRuns(bytes,part.size):bytes;
}
type TableReader=(name:string,limit?:number)=>Promise<Buffer>;
/** First, second and common names, checked against the counts in the save's own index. */
async function nameTables(get:TableReader,index:Buffer):Promise<Buffer[]> {
  const tables:Buffer[]=[];
  for(const [name,id] of [['first_names.dat',13],['second_names.dat',14],['common_names.dat',15]] as const) {
    let count:number|null=null;
    for(let i=0;i<22;i++) {
      const row=8+i*67;
      if(index[row]&&index.readInt32LE(row+51)===id) {
        if(count!==null||index.readInt32LE(row+63)!==1)throw new Error('Unsupported name index.');
        count=index.readInt32LE(row+55);
      }
    }
    const data=await get(name);
    if(count===null||count<0||count*NAME_WIDTH!==data.length)throw new Error('Name index length mismatch.');
    tables.push(data);
  }
  return tables;
}
/** Null when any part of the name cannot be resolved; never a guess. */
function personName(staff:Buffer,tables:Buffer[],ref:number):{fullName:string;commonName:string|null}|null {
  const parts=tables.map((table,j)=>{
    const id=staff.readInt32LE(ref*STAFF_WIDTH+4+j*4);
    if(id===-1)return '';
    if(id<0||id>=table.length/NAME_WIDTH)return null;
    const pos=id*NAME_WIDTH;
    if(table.readInt32LE(pos+51)!==id)return null;
    return nameText(table.subarray(pos,pos+51));
  });
  if(parts.includes(null)||!parts.some(Boolean))return null;
  return {fullName:[parts[0],parts[1]].filter(Boolean).join(' '),commonName:parts[2]||null};
}
/** Read a single club roster from a supplied save. Format facts from Bosman's documented
 * save-name utility; original API and validation. No game files or records are written. */
export async function readClubSquad(path:string,clubName:string):Promise<SquadSnapshot> {
  if(!clubName.trim()||clubName.length>150)throw new Error('Specify an exact full club name.');
  const file=await open(path,'r');
  try {
    const start=await file.stat();
    if(!start.isFile()||start.size<DIRECTORY_BYTES)throw new Error('Not a complete save container.');
    const {compressed,rows}=directory(await readExact(file,0,DIRECTORY_BYTES),start.size);
    const lookup=new Map(rows.map(row=>[row.name.toLowerCase(),row]));
    const get=(name:string,limit?:number)=>selectedTable(file,lookup,name,compressed,limit);
    const clubs=await get('club.dat'), staff=await get('staff.dat'), index=await get('index.dat',MAX_METADATA);
    if(clubs.length%CLUB_WIDTH!==0||staff.length%STAFF_WIDTH!==0||index.length<8+22*67)
      throw new Error('Unsupported roster table layout.');
    const tables=await nameTables(get,index);
    const matches:number[]=[];
    for(let i=0;i<clubs.length/CLUB_WIDTH;i++) {
      const row=i*CLUB_WIDTH;
      if(normalized(nameText(clubs.subarray(row+4,row+55)))===normalized(clubName))matches.push(i);
    }
    if(matches.length!==1)throw new Error(matches.length?'Ambiguous club name.':'Club not found; supply its full in-game name.');
    const clubRow=matches[0], row=clubRow*CLUB_WIDTH;
    const result:SquadSnapshot={club:nameText(clubs.subarray(row+4,row+55)),clubRow,players:[],unresolvedReferences:0,warnings:[]};
    const seen=new Set<number>();
    for(let i=0;i<50;i++) {
      const ref=clubs.readInt32LE(row+215+i*4);
      if(ref<0)continue;
      if(seen.has(ref)||ref>=staff.length/STAFF_WIDTH||staff.readInt32LE(ref*STAFF_WIDTH)!==ref) {
        result.unresolvedReferences++;continue;
      }
      seen.add(ref);
      const person=personName(staff,tables,ref);
      if(!person) {result.unresolvedReferences++;continue;}
      result.players.push({staffRow:ref,...person});
    }
    if(result.unresolvedReferences) result.warnings.push('Some squad references could not be resolved in the save staff table; omitted, not guessed.');
    const end=await file.stat();
    if(start.size!==end.size||start.mtimeMs!==end.mtimeMs)throw new Error('Save changed during inspection.');
    return result;
  } finally {await file.close();}
}

/** Club labels only. The squad reader still checks that a chosen label is unique. */
export async function clubLabels(path:string):Promise<string[]> {
  const file=await open(path,'r');
  try {
    const start=await file.stat();
    if(!start.isFile()||start.size<DIRECTORY_BYTES)throw new Error('Incomplete save.');
    const {compressed,rows}=directory(await readExact(file,0,DIRECTORY_BYTES),start.size);
    const table=await selectedTable(file,new Map(rows.map(r=>[r.name.toLowerCase(),r])),'club.dat',compressed);
    if(table.length%CLUB_WIDTH!==0)throw new Error('Unsupported club table.');
    const names:string[]=[];
    for(let i=0;i<table.length;i+=CLUB_WIDTH) {
      const label=nameText(table.subarray(i+4,i+55));
      if(label)names.push(label);
    }
    const end=await file.stat();
    if(start.size!==end.size||start.mtimeMs!==end.mtimeMs)throw new Error('Save changed during search.');
    return names;
  } finally {await file.close();}
}

const COMP_WIDTH=107;
export interface DivisionMoves {
  division:string;divisionRow:number;clubs:string[];
  /** Compared with the division that the save itself holds for the season before. */
  joined:{club:string;from:string|null}[];left:{club:string;to:string|null}[];
}
/**
 * Each division's clubs now, and who came and went at the last change of season. The save keeps both the
 * division and the one before it in the club record. Offsets checked against actual 0.9.0 careers.
 * With a name, only divisions with that exact name; otherwise only those with
 * a club that moved between two divisions. Clubs of leagues that are not running have none recorded for the season before.
 */
export async function readDivisions(path:string,name?:string):Promise<DivisionMoves[]> {
  if(name!==undefined&&!name.trim())throw new Error('Specify an exact division name.');
  const file=await open(path,'r');
  try {
    const start=await file.stat();
    if(!start.isFile()||start.size<DIRECTORY_BYTES)throw new Error('Not a complete save container.');
    const {compressed,rows}=directory(await readExact(file,0,DIRECTORY_BYTES),start.size);
    const lookup=new Map(rows.map(r=>[r.name.toLowerCase(),r]));
    const clubs=await selectedTable(file,lookup,'club.dat',compressed), comps=await selectedTable(file,lookup,'club_comp.dat',compressed);
    if(clubs.length%CLUB_WIDTH!==0||comps.length%COMP_WIDTH!==0)throw new Error('Unsupported division table layout.');
    const names:string[]=[];
    for(let i=0;i<comps.length/COMP_WIDTH;i++) {
      if(comps.readInt32LE(i*COMP_WIDTH)!==i)throw new Error('Unsupported division table layout.');
      names.push(nameText(comps.subarray(i*COMP_WIDTH+4,i*COMP_WIDTH+55)));
    }
    const all=names.map((division,divisionRow):DivisionMoves=>({division,divisionRow,clubs:[],joined:[],left:[]}));
    for(let i=0;i<clubs.length/CLUB_WIDTH;i++) {
      const row=i*CLUB_WIDTH, now=clubs.readInt32LE(row+87), before=clubs.readInt32LE(row+91);
      if(clubs.readInt32LE(row)!==i||[now,before].some(d=>d<-1||d>=names.length))throw new Error('Unsupported division table layout.');
      const club=nameText(clubs.subarray(row+4,row+55));
      if(now>=0)all[now].clubs.push(club);
      if(now===before)continue;
      if(now>=0)all[now].joined.push({club,from:names[before]??null});
      if(before>=0)all[before].left.push({club,to:names[now]??null});
    }
    const end=await file.stat();
    if(start.size!==end.size||start.mtimeMs!==end.mtimeMs)throw new Error('Save changed during inspection.');
    const found=all.filter(d=>name===undefined?d.joined.some(c=>c.from!==null)||d.left.some(c=>c.to!==null):normalized(d.division)===normalized(name));
    if(name!==undefined&&!found.length)throw new Error('Division not found; supply its full in-game name.');
    return found;
  } finally {await file.close();}
}

const FINANCE_WIDTH=359;
export interface ClubFinances { club:string; balance:number; weeklyWages:number }
export interface DivisionFinances {
  division:string; clubs:ClubFinances[]; inDebt:number;
  totals:{balance:number;weeklyWages:number}; medians:{balance:number;weeklyWages:number};
}
function median(values:number[]):number {
  const sorted=[...values].sort((a,b)=>a-b), middle=sorted.length>>1;
  return sorted.length%2?sorted[middle]:Math.round((sorted[middle-1]+sorted[middle])/2);
}
/**
 * Bank balance and weekly wage bill of each club of one division, in the pounds that the save itself holds.
 * Layout facts from Bosman's published save utility (edit_money.py) and inflation notes; independent implementation.
 * finance.dat holds a record per club and national side, so it can be longer than club.dat.
 */
export async function readFinances(path:string,name:string):Promise<DivisionFinances> {
  const [division,...others]=await readDivisions(path,name);
  if(others.length)throw new Error('Ambiguous division name.');
  const file=await open(path,'r');
  try {
    const start=await file.stat();
    const {compressed,rows}=directory(await readExact(file,0,DIRECTORY_BYTES),start.size);
    const lookup=new Map(rows.map(r=>[r.name.toLowerCase(),r]));
    const clubs=await selectedTable(file,lookup,'club.dat',compressed), money=await selectedTable(file,lookup,'finance.dat',compressed);
    if(money.length%FINANCE_WIDTH!==0||money.length/FINANCE_WIDTH<clubs.length/CLUB_WIDTH)throw new Error('Unsupported finance table layout.');
    const found:ClubFinances[]=[];
    for(let i=0;i<clubs.length/CLUB_WIDTH;i++) {
      if(clubs.readInt32LE(i*CLUB_WIDTH+87)!==division.divisionRow)continue;
      const row=i*FINANCE_WIDTH, balance=Number(money.readBigInt64LE(row));
      if(money.readInt32LE(row+8)!==i||!Number.isSafeInteger(balance))throw new Error('Unsupported finance table layout.');
      found.push({club:nameText(clubs.subarray(i*CLUB_WIDTH+4,i*CLUB_WIDTH+55)),balance,weeklyWages:money.readInt32LE(row+12)});
    }
    const end=await file.stat();
    if(start.size!==end.size||start.mtimeMs!==end.mtimeMs)throw new Error('Save changed during inspection.');
    if(!found.length)throw new Error('The division has no clubs in this save.');
    const balances=found.map(c=>c.balance), wages=found.map(c=>c.weeklyWages), sum=(v:number[])=>v.reduce((a,b)=>a+b,0);
    return {division:division.division,clubs:found.sort((a,b)=>b.balance-a.balance),inDebt:balances.filter(b=>b<0).length,
      totals:{balance:sum(balances),weeklyWages:sum(wages)},medians:{balance:median(balances),weeklyWages:median(wages)}};
  } finally {await file.close();}
}

export interface FinanceComparison {
  division:string; clubs:{club:string;balance:number;otherBalance:number;difference:number}[];
  medianDifference:number; totalDifference:number; onlyHere:string[]; onlyThere:string[];
}
/** Club by club, the other balance minus this one. Clubs that are in only one of the two divisions are listed, not compared. */
export function compareFinances(here:DivisionFinances,there:DivisionFinances):FinanceComparison {
  if(normalized(here.division)!==normalized(there.division))throw new Error('The two reports are of different divisions.');
  const others=new Map(there.clubs.map(c=>[normalized(c.club),c]));
  if(others.size!==there.clubs.length||new Set(here.clubs.map(c=>normalized(c.club))).size!==here.clubs.length)
    throw new Error('Repeated club name; the clubs cannot be matched.');
  const clubs:FinanceComparison['clubs']=[], onlyHere:string[]=[];
  for(const {club,balance} of here.clubs) {
    const other=others.get(normalized(club));
    if(!other){onlyHere.push(club);continue;}
    others.delete(normalized(club));
    clubs.push({club,balance,otherBalance:other.balance,difference:other.balance-balance});
  }
  if(!clubs.length)throw new Error('The two saves have no club in common in this division.');
  const differences=clubs.map(c=>c.difference);
  return {division:here.division,clubs:clubs.sort((a,b)=>b.difference-a.difference),medianDifference:median(differences),
    totalDifference:differences.reduce((a,b)=>a+b,0),onlyHere,onlyThere:[...others.values()].map(c=>c.club)};
}

const FITNESS_WIDTH=31;
export interface ClubCondition { club:string; players:number; average:number; lowest:number }
export interface DivisionCondition { division:string; clubs:ClubCondition[]; players:number; average:number; unresolvedReferences:number }
/**
 * Average and lowest player condition, in per cent, of each club of one division; reserves and youths count too.
 * injury.dat starts with a record per person in staff.dat, and holds condition in hundredths of a per cent.
 * Located by observation: a pair of 0.9.0 careers against the Cond. column of the game's own squad screen.
 * The game can show a lower figure for a player who carries a slight injury.
 */
export async function readCondition(path:string,name:string):Promise<DivisionCondition> {
  const [division,...others]=await readDivisions(path,name);
  if(others.length)throw new Error('Ambiguous division name.');
  const file=await open(path,'r');
  try {
    const start=await file.stat();
    const {compressed,rows}=directory(await readExact(file,0,DIRECTORY_BYTES),start.size);
    const lookup=new Map(rows.map(r=>[r.name.toLowerCase(),r]));
    const get=(table:string)=>selectedTable(file,lookup,table,compressed);
    const clubs=await get('club.dat'), staff=await get('staff.dat'), fitness=await get('injury.dat');
    const people=staff.length/STAFF_WIDTH;
    if(!Number.isInteger(people)||fitness.length<people*FITNESS_WIDTH)throw new Error('Unsupported condition table layout.');
    const found:ClubCondition[]=[], all:number[]=[];
    let unresolvedReferences=0;
    const mean=(values:number[])=>Math.round(values.reduce((a,b)=>a+b,0)/values.length/10)/10;
    for(let i=0;i<clubs.length/CLUB_WIDTH;i++) {
      const row=i*CLUB_WIDTH;
      if(clubs.readInt32LE(row+87)!==division.divisionRow)continue;
      const squad=new Set<number>();
      for(let j=0;j<50;j++) {
        const ref=clubs.readInt32LE(row+215+j*4);
        if(ref<0)continue;
        if(squad.has(ref)||ref>=people||staff.readInt32LE(ref*STAFF_WIDTH)!==ref)unresolvedReferences++;
        else squad.add(ref);
      }
      if(!squad.size)continue;
      const values=[...squad].map(ref=>fitness.readUInt16LE(ref*FITNESS_WIDTH+8));
      if(values.some(v=>v>10000))throw new Error('Unsupported condition table layout.');
      all.push(...values);
      found.push({club:nameText(clubs.subarray(row+4,row+55)),players:values.length,average:mean(values),lowest:Math.min(...values)/100});
    }
    const end=await file.stat();
    if(start.size!==end.size||start.mtimeMs!==end.mtimeMs)throw new Error('Save changed during inspection.');
    if(!found.length)throw new Error('The division has no players in this save.');
    return {division:division.division,clubs:found.sort((a,b)=>b.average-a.average),players:all.length,average:mean(all),unresolvedReferences};
  } finally {await file.close();}
}

const RETIREMENT_WIDTH=26;
export interface PlannedRetirement { name:string|null; club:string|null; born:string; manager:boolean; due:string }
export interface PlannedRetirements { players:number; staff:PlannedRetirement[] }
/**
 * Day of the year from zero, the year, then whether the day was counted with a 29 February.
 * The game can hold a leap year without that mark, and then shows the date of a common year.
 */
function saveDate(day:number,year:number,leap:number):string {
  if((leap!==0&&leap!==1)||day>364+leap||year<1850||year>2200)throw new Error('Unsupported date in this save.');
  return year+new Date(Date.UTC(leap?2000:2001,0,1+day)).toISOString().slice(4,10);
}
/**
 * People that the game has already put down to retire, and when. Players are only counted; other staff are listed, oldest first.
 * retire.dat holds a count, then a record per person with the club, the date it was decided and the date it is due.
 * Located by observation in 0.9.0 careers. Data of unknown meaning follows the list and is left alone.
 */
export async function readRetirements(path:string):Promise<PlannedRetirements> {
  const file=await open(path,'r');
  try {
    const start=await file.stat();
    if(!start.isFile()||start.size<DIRECTORY_BYTES)throw new Error('Not a complete save container.');
    const {compressed,rows}=directory(await readExact(file,0,DIRECTORY_BYTES),start.size);
    const lookup=new Map(rows.map(r=>[r.name.toLowerCase(),r]));
    const get=(table:string,limit?:number)=>selectedTable(file,lookup,table,compressed,limit);
    const list=await get('retire.dat',MAX_METADATA), staff=await get('staff.dat'), clubs=await get('club.dat');
    const index=await get('index.dat',MAX_METADATA);
    if(clubs.length%CLUB_WIDTH!==0||staff.length%STAFF_WIDTH!==0||index.length<8+22*67||
      list.length<4||4+list.readUInt32LE(0)*RETIREMENT_WIDTH>list.length)throw new Error('Unsupported retirement table layout.');
    const tables=await nameTables(get,index), found:PlannedRetirements={players:0,staff:[]}, seen=new Set<number>();
    for(let i=0;i<list.readUInt32LE(0);i++) {
      const row=4+i*RETIREMENT_WIDTH, ref=list.readInt32LE(row), club=list.readInt32LE(row+4);
      if(ref<0||ref>=staff.length/STAFF_WIDTH||staff.readInt32LE(ref*STAFF_WIDTH)!==ref||seen.has(ref)||
        club<-1||club>=clubs.length/CLUB_WIDTH)throw new Error('Unsupported retirement table layout.');
      seen.add(ref);
      const dueYear=list.readUInt16LE(row+18), person=ref*STAFF_WIDTH;
      // Here the mark is not filled in, so the year itself decides. No due date in a leap year has been checked in the game.
      const due=saveDate(list.readUInt16LE(row+16),dueYear,dueYear%4===0?1:0);
      if(staff.readInt32LE(person+97)!==-1){found.players++;continue;}
      found.staff.push({name:personName(staff,tables,ref)?.fullName||null,due,born:saveDate(staff.readUInt16LE(person+16),staff.readUInt16LE(person+18),staff.readInt32LE(person+20)),
        club:club<0?null:nameText(clubs.subarray(club*CLUB_WIDTH+4,club*CLUB_WIDTH+55)),manager:staff[person+61]===5});
    }
    const end=await file.stat();
    if(start.size!==end.size||start.mtimeMs!==end.mtimeMs)throw new Error('Save changed during inspection.');
    found.staff.sort((a,b)=>a.born.localeCompare(b.born));
    return found;
  } finally {await file.close();}
}

const NONPLAYER_WIDTH=68;
// Job codes seen in 0.9.0 careers: manager, then player and manager.
const MANAGER_JOBS=[5,12];
const STYLE_FIELDS={attacking:14,directness:19,pressing:31} as const;
export interface ManagerStyle { club:string; manager:string|null; attacking:number; directness:number; pressing:number }
export interface DivisionStyles {
  division:string; managers:ManagerStyle[]; withoutManager:string[]; averages:{attacking:number;directness:number;pressing:number};
}
/**
 * Attacking, Directness and Pressing, from 1 to 20, of the manager of each club of one division.
 * staff.dat holds the job, the club and a reference to nonplayer.dat, where the three are single bytes.
 * Located by observation in 0.9.0 careers. A club with no computer manager is listed apart: that includes the club of the player.
 */
export async function readManagerStyles(path:string,name:string):Promise<DivisionStyles> {
  const [division,...others]=await readDivisions(path,name);
  if(others.length)throw new Error('Ambiguous division name.');
  const file=await open(path,'r');
  try {
    const start=await file.stat();
    const {compressed,rows}=directory(await readExact(file,0,DIRECTORY_BYTES),start.size);
    const lookup=new Map(rows.map(r=>[r.name.toLowerCase(),r]));
    const get=(table:string,limit?:number)=>selectedTable(file,lookup,table,compressed,limit);
    const clubs=await get('club.dat'), staff=await get('staff.dat'), abilities=await get('nonplayer.dat'), index=await get('index.dat',MAX_METADATA);
    const unsupported=()=>new Error('Unsupported manager table layout.');
    if(staff.length%STAFF_WIDTH!==0||abilities.length%NONPLAYER_WIDTH!==0||index.length<8+22*67)throw unsupported();
    const tables=await nameTables(get,index), managers=new Map<number,number>();
    for(let i=0;i<staff.length/STAFF_WIDTH;i++) {
      const row=i*STAFF_WIDTH, club=staff.readInt32LE(row+57);
      if(!MANAGER_JOBS.includes(staff[row+61])||club<0)continue;
      if(staff.readInt32LE(row)!==i||club>=clubs.length/CLUB_WIDTH||managers.has(club))throw unsupported();
      managers.set(club,i);
    }
    const found:ManagerStyle[]=[], withoutManager:string[]=[];
    for(let i=0;i<clubs.length/CLUB_WIDTH;i++) {
      if(clubs.readInt32LE(i*CLUB_WIDTH+87)!==division.divisionRow)continue;
      const club=nameText(clubs.subarray(i*CLUB_WIDTH+4,i*CLUB_WIDTH+55)), person=managers.get(i);
      const ref=person===undefined?-1:staff.readInt32LE(person*STAFF_WIDTH+105);
      if(person===undefined||ref===-1){withoutManager.push(club);continue;}
      if(ref<0||ref>=abilities.length/NONPLAYER_WIDTH||abilities.readInt32LE(ref*NONPLAYER_WIDTH)!==ref)throw unsupported();
      const value=(offset:number)=>{
        const v=abilities.readInt8(ref*NONPLAYER_WIDTH+offset);
        if(v<1||v>20)throw unsupported();
        return v;
      };
      found.push({club,manager:personName(staff,tables,person)?.fullName||null,
        attacking:value(STYLE_FIELDS.attacking),directness:value(STYLE_FIELDS.directness),pressing:value(STYLE_FIELDS.pressing)});
    }
    const end=await file.stat();
    if(start.size!==end.size||start.mtimeMs!==end.mtimeMs)throw new Error('Save changed during inspection.');
    if(!found.length)throw new Error('The division has no managers in this save.');
    const mean=(key:keyof typeof STYLE_FIELDS)=>Math.round(found.reduce((a,m)=>a+m[key],0)/found.length*10)/10;
    return {division:division.division,managers:found.sort((a,b)=>a.club.localeCompare(b.club)),withoutManager,
      averages:{attacking:mean('attacking'),directness:mean('directness'),pressing:mean('pressing')}};
  } finally {await file.close();}
}

const PLAYER_WIDTH=70;
const SKILL_FIELDS={anticipation:30,decisions:36,handling:42,positioning:57,reflexes:58} as const;
export type SkillAverages = {players:number}&Record<keyof typeof SKILL_FIELDS,number|null>;
export interface NewPlayers {
  /** The people of the later save who are not in the first one. */
  newPlayers:{goalkeepers:SkillAverages;outfield:SkillAverages};
  /** How many of them were born in each year, oldest first. */
  birthYears:{year:number;players:number}[];
  /** Players of the first save born from this year on, to compare with. Null when the start year is unknown. */
  youngsters:{bornFrom:number;goalkeepers:SkillAverages;outfield:SkillAverages}|null;
  realPlayers:number|null;
}
/**
 * Average Anticipation, Decisions, Handling, Positioning and Reflexes, and years of birth, of the players who came between two saves of one career.
 * These are the numbers that the save holds, from about -128 to 127. The game works out the 1 to 20 of its screens from
 * them and the ability of the player, so they compare groups and are not the figures of the profile.
 * A newcomer takes the staff.dat record of somebody who left: another name and birth date in the same row.
 * Field positions follow the commonly known player record; checked in 0.9.0 careers and against two profile screens.
 */
export async function readNewPlayers(firstPath:string,laterPath:string):Promise<NewPlayers> {
  const unsupported=()=>new Error('Unsupported player table layout.');
  const load=async(path:string)=>{
    const season=(await inspectSave(path)).season;
    const file=await open(path,'r');
    try {
      const start=await file.stat();
      const {compressed,rows}=directory(await readExact(file,0,DIRECTORY_BYTES),start.size);
      const lookup=new Map(rows.map(r=>[r.name.toLowerCase(),r]));
      const staff=await selectedTable(file,lookup,'staff.dat',compressed), players=await selectedTable(file,lookup,'player.dat',compressed);
      const real=lookup.has('bosman_real_players.dat')?await selectedTable(file,lookup,'bosman_real_players.dat',compressed,MAX_METADATA):null;
      if(!staff.length||staff.length%STAFF_WIDTH!==0||players.length%PLAYER_WIDTH!==0)throw unsupported();
      const end=await file.stat();
      if(start.size!==end.size||start.mtimeMs!==end.mtimeMs)throw new Error('Save changed during inspection.');
      // Header seen in two careers: version, length and then how many real players came in.
      const realPlayers=real&&real.length>=16&&real.readUInt32LE(0)===1&&real.readUInt32LE(4)===real.length?real.readUInt32LE(8):null;
      return {season,staff,players,realPlayers};
    } finally {await file.close();}
  };
  const first=await load(firstPath), later=await load(laterPath);
  if(first.season&&later.season&&first.season.startYear!==later.season.startYear||first.staff.length>later.staff.length||
    (first.realPlayers??0)>(later.realPlayers??Infinity))
    throw new Error('The two saves are not of the same career, or are in the wrong order.');
  const playerRow=(save:typeof first,person:number)=>{
    if(save.staff.readInt32LE(person)!==person/STAFF_WIDTH)throw unsupported();
    const ref=save.staff.readInt32LE(person+97);
    if(ref===-1)return null;
    const row=ref*PLAYER_WIDTH;
    if(ref<0||row>=save.players.length||save.players.readInt32LE(row)!==ref)throw unsupported();
    return row;
  };
  const summary=(save:typeof first,rows:number[])=>{
    const group=(goalkeepers:boolean):SkillAverages=>{
      const chosen=rows.filter(row=>(save.players[row+15]>=15)===goalkeepers);
      const mean=(offset:number)=>chosen.length?Math.round(chosen.reduce((a,row)=>a+save.players.readInt8(row+offset),0)/chosen.length*10)/10:null;
      return {players:chosen.length,anticipation:mean(SKILL_FIELDS.anticipation),decisions:mean(SKILL_FIELDS.decisions),
        handling:mean(SKILL_FIELDS.handling),positioning:mean(SKILL_FIELDS.positioning),reflexes:mean(SKILL_FIELDS.reflexes)};
    };
    return {goalkeepers:group(true),outfield:group(false)};
  };
  const came:number[]=[], years=new Map<number,number>();
  let stayed=0;
  for(let person=0;person<later.staff.length;person+=STAFF_WIDTH) {
    const row=playerRow(later,person);
    // Three name references and the birth date.
    if(person<first.staff.length&&first.staff.subarray(person+4,person+24).equals(later.staff.subarray(person+4,person+24)))stayed++;
    else if(row!==null) {
      came.push(row);
      const year=later.staff.readUInt16LE(person+18);
      years.set(year,(years.get(year)??0)+1);
    }
  }
  if(!stayed)throw new Error('The two saves are not of the same career: they have nobody in common.');
  const young:number[]=[], bornFrom=first.season?first.season.startYear-20:null;
  if(bornFrom!==null)for(let person=0;person<first.staff.length;person+=STAFF_WIDTH) {
    const row=playerRow(first,person);
    if(row!==null&&first.staff.readUInt16LE(person+18)>=bornFrom)young.push(row);
  }
  return {newPlayers:summary(later,came),birthYears:[...years].sort((a,b)=>a[0]-b[0]).map(([year,players])=>({year,players})),
    youngsters:bornFrom===null?null:{bornFrom,...summary(first,young)},realPlayers:later.realPlayers};
}
