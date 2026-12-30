import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inspectSave, readClubSquad, clubLabels, readDivisions } from '../src/companion/save-inspect.ts';

const headerSize=268012, entrySize=268;
function season(year=2001,rules=1) {
  const b=Buffer.alloc(16);
  [1,16,year,rules].forEach((value,i)=>b.writeUInt32LE(value,4*i));
  return b;
}
function schema() {
  const b=Buffer.alloc(44);
  b.writeUInt32LE(1,0); b.writeUInt32LE(44,4);
  b.write('0.9.0',12);
  return b;
}
function compressed(data:Buffer):Buffer {
  // Synthetic literal-only compression fixture: high values escaped as a 1-byte run.
  return Buffer.from([...data].flatMap(b=>b<=128?[b]:[129,b]));
}
function fixture(entries:[string,Buffer][],version=3):Buffer {
  const header=Buffer.alloc(headerSize);header.writeUInt32LE(version,0);header.writeUInt32LE(22,4);header.writeUInt32LE(entries.length,8);
  let offset=headerSize;
  const parts=entries.map(([name,data],i)=>{
    const row=12+i*entrySize, body=version===4?compressed(data):data;
    header.writeUInt32LE(offset,row);header.writeUInt32LE(data.length,row+4);header.write(name,row+8,'utf8');
    offset+=body.length;return body;
  });
  return Buffer.concat([header,...parts]);
}
async function withSave(blob:Buffer,fn:(path:string)=>Promise<void>) {
  const dir=await mkdtemp(join(tmpdir(),'tl-save-'));
  try { const file=join(dir,'test.sav');await writeFile(file,blob);await fn(file); }
  finally {await rm(dir,{recursive:true,force:true});}
}
test('reads stored structural data and verified season marker without changing save',async()=>{
  const blob=fixture([['staff.dat',Buffer.from([1,2,3])],['player.dat',Buffer.from([7])],['bosman_season.dat',season()],['bosman_schema.dat',schema()]]);
  await withSave(blob,async file=>{
    const report=await inspectSave(file);
    assert.deepEqual(report.season,{startYear:2001,changingRules:true});
    assert.equal(report.bosmanVersion,'0.9.0');
    assert.deepEqual(report.presentData,['staff','players']);
    assert.equal(report.members,4);
    assert.equal(report.compression,'stored');
    assert.deepEqual(report.warnings,[]);
    assert.deepEqual(await readFile(file),blob);
  });
});
test('reads bounded compressed metadata from synthetic fixture',async()=>{
  await withSave(fixture([['bosman_season.dat',season(2026,0)],['bosman_schema.dat',schema()]],4),async file=>{
    const report=await inspectSave(file);
    assert.equal(report.compression,'compressed');
    assert.deepEqual(report.season,{startYear:2026,changingRules:false});
  });
});
test('rejects duplicate names, invalid versions and offsets, truncated directory',async()=>{
  const duplicate=fixture([['club.dat',Buffer.from('x')],['CLUB.DAT',Buffer.from('y')]]);
  const invalid=fixture([['club.dat',Buffer.from('x')]],9);
  const overlap=fixture([['a.dat',Buffer.from('abcd')],['b.dat',Buffer.from('efgh')]]);
  overlap.writeUInt32LE(headerSize+1,12+entrySize);
  for(const blob of [duplicate,invalid,overlap,Buffer.alloc(12)])
    await withSave(blob,async file=>assert.rejects(inspectSave(file)));
});
test('never invents metadata for missing or unknown formats',async()=>{
  const invalid=season();invalid.writeUInt32LE(90,0);
  await withSave(fixture([['bosman_season.dat',invalid]]),async file=>{
    const report=await inspectSave(file);
    assert.equal(report.season,null);assert.equal(report.bosmanVersion,null);
    assert.equal(report.warnings.length,2);
  });
});
function nameTable(value:string) {
  const b=Buffer.alloc(60);b.write(value,0,'latin1');b.writeInt32LE(0,51);return b;
}
function squadFixture(version=3) {
  const clubs=Buffer.alloc(581);clubs.write('Fictional Athletic',4);
  for(let i=0;i<50;i++)clubs.writeInt32LE(-1,215+4*i);
  clubs.writeInt32LE(0,215);clubs.writeInt32LE(500,219);
  const staff=Buffer.alloc(110);staff.writeInt32LE(0,0);
  for(let i=0;i<3;i++)staff.writeInt32LE(0,4+i*4);
  const index=Buffer.alloc(8+22*67);
  for(let i=0;i<3;i++){
    const row=8+i*67; index[row]=1;index.writeInt32LE(13+i,row+51);index.writeInt32LE(1,row+55);index.writeInt32LE(1,row+63);
  }
  return fixture([['club.dat',clubs],['staff.dat',staff],['index.dat',index],['first_names.dat',nameTable('Nilo')],
    ['second_names.dat',nameTable('Serrin')],['common_names.dat',nameTable('Nilo')]],version);
}
test('resolves a club subset locally, explicitly reports absent staff and preserves input',async()=>{
  for(const version of [3,4]){
    const blob=squadFixture(version);
    await withSave(blob,async file=>{
      assert.deepEqual(await clubLabels(file),['Fictional Athletic']);
      const squad=await readClubSquad(file,'fictional athletic');
      assert.equal(squad.club,'Fictional Athletic');
      assert.deepEqual(squad.players,[{staffRow:0,fullName:'Nilo Serrin',commonName:'Nilo'}]);
      assert.equal(squad.unresolvedReferences,1);
      assert.equal(squad.warnings.length,1);
      assert.deepEqual(await readFile(file),blob);
      await assert.rejects(readClubSquad(file,'Unknown'),/Club not found/);
    });
  }
});

test('historical rules reader distinguishes enabled, disabled, missing and unknown layouts',async()=>{
  for(const version of [3,4]) {
    const rules=Buffer.alloc(136);
    rules.writeUInt32LE(1);rules.writeUInt32LE(rules.length,4);
    for(const flag of [0,1,2]) {
      rules[8+41]=flag;
      const blob=fixture([['bosman_schema.dat',schema()],['bosman_rules.dat',rules]],version);
      await withSave(blob,async path=>{
        assert.equal((await inspectSave(path)).realRegens,flag===2?null:flag===1);
        assert.deepEqual(await readFile(path),blob);
      });
    }
    rules[8+41]=1;
    const future=schema();future.write('1.0.0',12);
    for(const entries of [
      [['bosman_schema.dat',schema()]],
      [['bosman_schema.dat',future],['bosman_rules.dat',rules]],
      [['bosman_schema.dat',schema()],['bosman_rules.dat',rules.subarray(0,120)]],
    ] as [string,Buffer][][]) {
      await withSave(fixture(entries,version),async path=>assert.equal((await inspectSave(path)).realRegens,null));
    }
  }
});

function divisionFixture(version:number,change?:(clubs:Buffer,comps:Buffer)=>void) {
  const comps=Buffer.alloc(3*107), clubs=Buffer.alloc(4*581);
  ['Top Flight','Lower Flight','Quiet Flight'].forEach((name,i)=>{comps.writeInt32LE(i,i*107);comps.write(name,i*107+4,'latin1');});
  // name, division now, division the season before
  ([['Northmoor',0,0],['Eastwick',0,1],['Southbay',1,0],['Westfold',2,2]] as const).forEach(([name,now,before],i)=>{
    const row=i*581;
    clubs.writeInt32LE(i,row);clubs.write(name,row+4,'latin1');clubs.writeInt32LE(now,row+87);clubs.writeInt32LE(before,row+91);
  });
  change?.(clubs,comps);
  return fixture([['club.dat',clubs],['club_comp.dat',comps]],version);
}
test('reads divisions with the clubs that came and went, without changing the save',async()=>{
  for(const version of [3,4]) {
    const blob=divisionFixture(version);
    await withSave(blob,async file=>{
      const [top,lower,...others]=await readDivisions(file);
      assert.deepEqual(others,[]);
      assert.deepEqual(top,{division:'Top Flight',divisionRow:0,clubs:['Northmoor','Eastwick'],
        joined:[{club:'Eastwick',from:'Lower Flight'}],left:[{club:'Southbay',to:'Lower Flight'}]});
      assert.deepEqual(lower.clubs,['Southbay']);
      const quiet=await readDivisions(file,'quiet flight');
      assert.equal(quiet.length,1);
      assert.deepEqual([quiet[0].clubs,quiet[0].joined,quiet[0].left],[['Westfold'],[],[]]);
      await assert.rejects(readDivisions(file,'Unknown'),/Division not found/);
      await assert.rejects(readDivisions(file,' '),/exact division name/);
      assert.deepEqual(await readFile(file),blob);
    });
  }
});
test('reports clubs without a division and refuses unknown division layouts',async()=>{
  await withSave(divisionFixture(3,clubs=>{clubs.writeInt32LE(-1,2*581+87);clubs.writeInt32LE(-1,581+91);}),async file=>{
    const [top]=await readDivisions(file,'Top Flight');
    assert.deepEqual([top.joined,top.left],[[{club:'Eastwick',from:null}],[{club:'Southbay',to:null}]]);
    assert.deepEqual(await readDivisions(file),[]);
  });
  for(const change of [(c:Buffer)=>c.writeInt32LE(3,87),(c:Buffer)=>c.writeInt32LE(-2,91),(c:Buffer)=>c.writeInt32LE(9,581),
    (_:Buffer,d:Buffer)=>d.writeInt32LE(9,107)])
    await withSave(divisionFixture(3,change),async file=>assert.rejects(readDivisions(file),/Unsupported division table/));
});
