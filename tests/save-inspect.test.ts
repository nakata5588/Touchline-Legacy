import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inspectSave, readClubSquad, clubLabels, readDivisions, readFinances, compareFinances, readCondition, readRetirements, readManagerStyles, readNewPlayers } from '../src/companion/save-inspect.ts';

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
    for(const flag of [0,1,2]) {
      rules[8+70]=flag;
      await withSave(fixture([['bosman_schema.dat',schema()],['bosman_rules.dat',rules]],version),async path=>{
        const report=await inspectSave(path);
        assert.deepEqual([report.inflation,report.firstSeasonTickets,report.realRegens],[flag===2?null:flag===1,false,true]);
      });
    }
    rules[8+70]=0;
    for(const flag of [0,1,2]) {
      rules[8+71]=flag;
      await withSave(fixture([['bosman_schema.dat',schema()],['bosman_rules.dat',rules]],version),async path=>{
        const report=await inspectSave(path);
        assert.deepEqual([report.firstSeasonTickets,report.inflation],[flag===2?null:flag===1,false]);
      });
    }
    rules[8+71]=0;
    for(const flag of [0,1,2]) {
      rules[8+72]=flag;
      await withSave(fixture([['bosman_schema.dat',schema()],['bosman_rules.dat',rules]],version),async path=>{
        const report=await inspectSave(path);
        assert.deepEqual([report.noDividends,report.firstSeasonTickets,report.inflation],[flag===2?null:flag===1,false,false]);
      });
    }
    rules[8+72]=0;
    for(const flag of [0,1,2]) {
      rules[8+61]=flag;
      await withSave(fixture([['bosman_schema.dat',schema()],['bosman_rules.dat',rules]],version),async path=>{
        const report=await inspectSave(path);
        assert.deepEqual([report.fitnessFix,report.noDividends,report.inflation],[flag===2?null:flag===1,false,false]);
      });
    }
    rules[8+61]=0;
    for(const flag of [0,1,2]) {
      rules[8+35]=flag;
      await withSave(fixture([['bosman_schema.dat',schema()],['bosman_rules.dat',rules]],version),async path=>{
        const report=await inspectSave(path);
        assert.deepEqual([report.managersRetireLater,report.fitnessFix,report.realRegens],[flag===2?null:flag===1,false,true]);
      });
    }
    rules[8+35]=0;
    for(const flag of [0,1,2]) {
      rules[8+90]=flag;
      await withSave(fixture([['bosman_schema.dat',schema()],['bosman_rules.dat',rules]],version),async path=>{
        const report=await inspectSave(path);
        assert.deepEqual([report.managerStyleFix,report.managersRetireLater],[flag===2?null:flag===1,false]);
      });
    }
    rules[8+90]=0;
    for(const flag of [0,1,2]) {
      rules[8+43]=flag;
      await withSave(fixture([['bosman_schema.dat',schema()],['bosman_rules.dat',rules]],version),async path=>{
        const report=await inspectSave(path);
        assert.deepEqual([report.regenFreshSkills,report.managerStyleFix,report.realRegens],[flag===2?null:flag===1,false,true]);
      });
    }
    rules[8+43]=0;
    for(const flag of [0,1,2]) {
      rules[8+31]=flag;
      await withSave(fixture([['bosman_schema.dat',schema()],['bosman_rules.dat',rules]],version),async path=>{
        const report=await inspectSave(path);
        assert.deepEqual([report.regenFixes,report.regenFreshSkills],[flag===2?null:flag===1,false]);
      });
    }
    for(const entries of [
      [['bosman_schema.dat',schema()]],
      [['bosman_schema.dat',future],['bosman_rules.dat',rules]],
      [['bosman_schema.dat',schema()],['bosman_rules.dat',rules.subarray(0,120)]],
    ] as [string,Buffer][][]) {
      await withSave(fixture(entries,version),async path=>{
        const report=await inspectSave(path);
        assert.deepEqual([report.realRegens,report.inflation,report.firstSeasonTickets,report.noDividends,report.fitnessFix,report.managersRetireLater,report.managerStyleFix,report.regenFreshSkills,report.regenFixes],[null,null,null,null,null,null,null,null,null]);
      });
    }
  }
});

function divisionFixture(version:number,change?:(clubs:Buffer,comps:Buffer)=>void,more:[string,Buffer][]=[]) {
  const comps=Buffer.alloc(3*107), clubs=Buffer.alloc(4*581);
  ['Top Flight','Lower Flight','Quiet Flight'].forEach((name,i)=>{comps.writeInt32LE(i,i*107);comps.write(name,i*107+4,'latin1');});
  // name, division now, division the season before
  ([['Northmoor',0,0],['Eastwick',0,1],['Southbay',1,0],['Westfold',2,2]] as const).forEach(([name,now,before],i)=>{
    const row=i*581;
    clubs.writeInt32LE(i,row);clubs.write(name,row+4,'latin1');clubs.writeInt32LE(now,row+87);clubs.writeInt32LE(before,row+91);
  });
  change?.(clubs,comps);
  return fixture([['club.dat',clubs],['club_comp.dat',comps],...more],version);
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

// One record per club plus one for a national side, as in the game: balance, club number, weekly wages.
function moneyTable(rows:[bigint,number][]) {
  const table=Buffer.alloc(rows.length*359);
  rows.forEach(([balance,wages],i)=>{table.writeBigInt64LE(balance,i*359);table.writeInt32LE(i,i*359+8);table.writeInt32LE(wages,i*359+12);});
  return table;
}
test('reads the balances and wages of one division, without changing the save',async()=>{
  const money=moneyTable([[5_000_000_000n,9000],[-250n,3001],[70n,40],[80n,50],[0n,0]]);
  for(const version of [3,4]) {
    const blob=divisionFixture(version,undefined,[['finance.dat',money]]);
    await withSave(blob,async file=>{
      assert.deepEqual(await readFinances(file,'top flight'),{division:'Top Flight',inDebt:1,
        clubs:[{club:'Northmoor',balance:5_000_000_000,weeklyWages:9000},{club:'Eastwick',balance:-250,weeklyWages:3001}],
        totals:{balance:4_999_999_750,weeklyWages:12001},medians:{balance:2_499_999_875,weeklyWages:6001}});
      assert.equal((await readFinances(file,'Lower Flight')).medians.balance,70);
      await assert.rejects(readFinances(file,'Unknown'),/Division not found/);
      assert.deepEqual(await readFile(file),blob);
    });
  }
});
test('refuses unknown finance layouts',async()=>{
  const good=moneyTable([[1n,1],[1n,1],[1n,1],[1n,1]]), swapped=Buffer.from(good), huge=Buffer.from(good);
  swapped.writeInt32LE(3,8);huge.writeBigInt64LE(2n**62n,0);
  for(const table of [good.subarray(1),good.subarray(359),swapped,huge])
    await withSave(divisionFixture(3,undefined,[['finance.dat',table]]),async file=>
      assert.rejects(readFinances(file,'Top Flight'),/Unsupported finance table/));
  await withSave(divisionFixture(3),async file=>assert.rejects(readFinances(file,'Top Flight'),/finance.dat/));
});
test('compares the same clubs in two saves and lists the ones that cannot be matched',async()=>{
  const first=divisionFixture(3,undefined,[['finance.dat',moneyTable([[100n,1],[-50n,1],[70n,1],[80n,1]])]]);
  const second=divisionFixture(4,clubs=>{clubs.writeInt32LE(1,581+87);clubs.writeInt32LE(0,2*581+87);},
    [['finance.dat',moneyTable([[350n,1],[10n,1],[40n,1],[80n,1]])]]);
  await withSave(first,async a=>withSave(second,async b=>{
    const top=await readFinances(a,'Top Flight'), other=await readFinances(b,'Top Flight');
    assert.deepEqual(compareFinances(top,other),{division:'Top Flight',
      clubs:[{club:'Northmoor',balance:100,otherBalance:350,difference:250}],
      medianDifference:250,totalDifference:250,onlyHere:['Eastwick'],onlyThere:['Southbay']});
    assert.deepEqual(compareFinances(top,top).clubs.map(c=>c.difference),[0,0]);
    assert.throws(()=>compareFinances(top,{...other,division:'Lower Flight'}),/different divisions/);
    assert.throws(()=>compareFinances(top,{...other,clubs:[other.clubs[0],other.clubs[0]]}),/Repeated club name/);
    assert.throws(()=>compareFinances({...top,clubs:[top.clubs[1]]},{...other,clubs:[other.clubs[1]]}),/no club in common/);
  }));
});

// One record per person, then other data that the reader must leave alone.
function conditionEntries(values:number[]):[string,Buffer][] {
  const staff=Buffer.alloc(values.length*110), fitness=Buffer.alloc(values.length*31+7,0xff);
  values.forEach((value,i)=>{staff.writeInt32LE(i,i*110);fitness.writeUInt16LE(value,i*31+8);});
  return [['staff.dat',staff],['injury.dat',fitness]];
}
function squads(lists:number[][]) {
  return (clubs:Buffer)=>{
    for(let i=0;i<4;i++)for(let j=0;j<50;j++)clubs.writeInt32LE(lists[i]?.[j]??-1,i*581+215+j*4);
  };
}
test('reads the condition of one division, without changing the save',async()=>{
  for(const version of [3,4]) {
    const blob=divisionFixture(version,squads([[0,2,900],[1],[3]]),conditionEntries([8800,9925,8725,7000]));
    await withSave(blob,async file=>{
      assert.deepEqual(await readCondition(file,'top flight'),{division:'Top Flight',players:3,average:91.5,unresolvedReferences:1,
        clubs:[{club:'Eastwick',players:1,average:99.3,lowest:99.25},{club:'Northmoor',players:2,average:87.6,lowest:87.25}]});
      assert.equal((await readCondition(file,'Lower Flight')).average,70);
      await assert.rejects(readCondition(file,'Quiet Flight'),/no players/);
      await assert.rejects(readCondition(file,'Unknown'),/Division not found/);
      assert.deepEqual(await readFile(file),blob);
    });
  }
});
test('refuses unknown condition layouts',async()=>{
  const [staff,fitness]=conditionEntries([8800,10001]);
  for(const entries of [[staff,fitness],[staff,['injury.dat',fitness[1].subarray(0,61)]],[['staff.dat',staff[1].subarray(1)],fitness]] as [string,Buffer][][])
    await withSave(divisionFixture(3,squads([[0,1]]),entries),async file=>
      assert.rejects(readCondition(file,'Top Flight'),/Unsupported condition table/));
  await withSave(divisionFixture(3,squads([[0]]),[staff]),async file=>assert.rejects(readCondition(file,'Top Flight'),/injury.dat/));
});

// One record per person put down to retire, then other data that the reader must leave alone.
function retirementFixture(version:number,change?:(list:Buffer,staff:Buffer)=>void) {
  const staff=Buffer.alloc(4*110), list=Buffer.alloc(4+3*26+20,0xff), index=Buffer.alloc(8+22*67);
  const date=(b:Buffer,at:number,day:number,year:number)=>{b.writeUInt16LE(day,at);b.writeUInt16LE(year,at+2);b.writeInt32LE(0,at+4);};
  // player record or none, job, day and year of birth
  ([[7,11,0,1967],[-1,5,48,1933],[-1,9,31,1930],[-1,5,0,1950]] as const).forEach(([player,job,day,year],i)=>{
    const row=i*110;
    staff.writeInt32LE(i,row);for(let j=0;j<3;j++)staff.writeInt32LE(0,row+4+j*4);
    date(staff,row+16,day,year);staff[row+61]=job;staff.writeInt32LE(player,row+97);
  });
  list.writeUInt32LE(3,0);
  [[0,0],[1,1],[2,-1]].forEach(([ref,club],i)=>{
    const row=4+i*26;
    list.writeInt32LE(ref,row);list.writeInt32LE(club,row+4);date(list,row+8,1,2001);date(list,row+16,170+i,2002);
    list.writeInt32LE(-7,row+20); // The game leaves this part of the due date unfilled.
  });
  for(let i=0;i<3;i++){const row=8+i*67;index[row]=1;index.writeInt32LE(13+i,row+51);index.writeInt32LE(1,row+55);index.writeInt32LE(1,row+63);}
  change?.(list,staff);
  return divisionFixture(version,undefined,[['staff.dat',staff],['retire.dat',list],['index.dat',index],
    ['first_names.dat',nameTable('Nilo')],['second_names.dat',nameTable('Serrin')],['common_names.dat',nameTable('')]]);
}
test('lists the staff put down to retire, without changing the save',async()=>{
  for(const version of [3,4]) {
    const blob=retirementFixture(version);
    await withSave(blob,async file=>{
      assert.deepEqual(await readRetirements(file),{players:1,staff:[
        {name:'Nilo Serrin',club:null,born:'1930-02-01',manager:false,due:'2002-06-22'},
        {name:'Nilo Serrin',club:'Eastwick',born:'1933-02-18',manager:true,due:'2002-06-21'}]});
      assert.deepEqual(await readFile(file),blob);
    });
  }
  await withSave(retirementFixture(3,list=>list.writeUInt32LE(0,0)),async file=>
    assert.deepEqual(await readRetirements(file),{players:0,staff:[]}));
  // The same day of a leap year, without and with the mark that counts 29 February.
  for(const [leap,born] of [[0,'1940-05-18'],[1,'1940-05-17']] as const)
    await withSave(retirementFixture(3,(_,staff)=>{staff.writeUInt16LE(137,110+16);staff.writeUInt16LE(1940,110+18);staff.writeInt32LE(leap,110+20);}),
      async file=>assert.equal((await readRetirements(file)).staff[1].born,born));
  await withSave(retirementFixture(3,(_,staff)=>staff.writeInt32LE(9,110+4)),async file=>
    assert.equal((await readRetirements(file)).staff[1].name,null));
});
test('refuses unknown retirement layouts',async()=>{
  for(const change of [(l:Buffer)=>l.writeUInt32LE(5,0),(l:Buffer)=>l.writeInt32LE(4,4),(l:Buffer)=>l.writeInt32LE(0,4+26),
    (l:Buffer)=>l.writeInt32LE(4,8),(l:Buffer)=>l.writeUInt16LE(365,4+16),(_:Buffer,s:Buffer)=>s.writeInt32LE(2,110+20),(_:Buffer,s:Buffer)=>s.writeInt32LE(9,110)])
    await withSave(retirementFixture(3,change),async file=>assert.rejects(readRetirements(file),/Unsupported/));
  await withSave(divisionFixture(3),async file=>assert.rejects(readRetirements(file),/retire.dat/));
});

// Three managers, of whom one has no club and one also plays, and an assistant. The third club has no manager.
function styleFixture(version:number,change?:(staff:Buffer,abilities:Buffer)=>void) {
  const staff=Buffer.alloc(4*110), abilities=Buffer.alloc(4*68), index=Buffer.alloc(8+22*67);
  // job, club, reference, then attacking, directness and pressing
  ([[5,1,2,[15,4,16]],[5,-1,1,[1,1,1]],[9,2,0,[2,2,2]],[12,0,3,[8,11,20]]] as const).forEach(([job,club,ref,style],i)=>{
    const row=i*110, person=ref*68;
    staff.writeInt32LE(i,row);for(let j=0;j<3;j++)staff.writeInt32LE(0,row+4+j*4);
    staff.writeInt32LE(club,row+57);staff[row+61]=job;staff.writeInt32LE(-1,row+97);staff.writeInt32LE(ref,row+105);
    abilities.writeInt32LE(ref,person);[14,19,31].forEach((at,j)=>{abilities[person+at]=style[j];});
  });
  for(let i=0;i<3;i++){const row=8+i*67;index[row]=1;index.writeInt32LE(13+i,row+51);index.writeInt32LE(1,row+55);index.writeInt32LE(1,row+63);}
  change?.(staff,abilities);
  return divisionFixture(version,undefined,[['staff.dat',staff],['nonplayer.dat',abilities],['index.dat',index],
    ['first_names.dat',nameTable('Nilo')],['second_names.dat',nameTable('Serrin')],['common_names.dat',nameTable('')]]);
}
test('reads the styles of the managers of one division, without changing the save',async()=>{
  for(const version of [3,4]) {
    const blob=styleFixture(version);
    await withSave(blob,async file=>{
      assert.deepEqual(await readManagerStyles(file,'top flight'),{division:'Top Flight',withoutManager:[],managers:[
        {club:'Eastwick',manager:'Nilo Serrin',attacking:15,directness:4,pressing:16},
        {club:'Northmoor',manager:'Nilo Serrin',attacking:8,directness:11,pressing:20}],
        averages:{attacking:11.5,directness:7.5,pressing:18}});
      await assert.rejects(readManagerStyles(file,'Lower Flight'),/no managers/);
      await assert.rejects(readManagerStyles(file,'Unknown'),/Division not found/);
      assert.deepEqual(await readFile(file),blob);
    });
  }
  // Nothing is guessed for a manager without a record of abilities or with an unknown name.
  await withSave(styleFixture(3,staff=>{staff.writeInt32LE(-1,105);staff.writeInt32LE(9,330+4);}),async file=>{
    const report=await readManagerStyles(file,'Top Flight');
    assert.deepEqual([report.withoutManager,report.managers.length,report.managers[0].manager],[['Eastwick'],1,null]);
  });
});
test('refuses unknown manager layouts',async()=>{
  for(const change of [(s:Buffer)=>s.writeInt32LE(9,57),(s:Buffer)=>s.writeInt32LE(1,330+57),(s:Buffer)=>s.writeInt32LE(4,105),
    (s:Buffer)=>s.writeInt32LE(7,0),(_:Buffer,a:Buffer)=>a.writeInt32LE(1,2*68),(_:Buffer,a:Buffer)=>{a[2*68+31]=21;},(_:Buffer,a:Buffer)=>{a[2*68+14]=0;}])
    await withSave(styleFixture(3,change),async file=>assert.rejects(readManagerStyles(file,'Top Flight'),/Unsupported manager table/));
  await withSave(divisionFixture(3),async file=>assert.rejects(readManagerStyles(file,'Top Flight'),/staff.dat/));
});

// Each person: name reference, year of birth, player record or -1. Each player: goalkeeping, then the four skills.
type Person=[number,number,number];
function newcomerFixture(version:number,people:Person[],skills:number[][],real?:number,startYear=2001,change?:(staff:Buffer,players:Buffer)=>void) {
  const staff=Buffer.alloc(people.length*110), players=Buffer.alloc(skills.length*70), log=Buffer.alloc(24);
  people.forEach(([name,year,ref],i)=>{
    staff.writeInt32LE(i,i*110);staff.writeInt32LE(name,i*110+4);staff.writeUInt16LE(year,i*110+18);staff.writeInt32LE(ref,i*110+97);
  });
  skills.forEach((values,i)=>{
    players.writeInt32LE(i,i*70);players[i*70+15]=values[0];
    [30,36,42,58].forEach((at,j)=>players.writeInt8(values[j+1],i*70+at));
    players.writeInt8(i*4-9,i*70+57);
  });
  change?.(staff,players);
  [1,24,real??0].forEach((v,i)=>log.writeUInt32LE(v,i*4));
  return fixture([['bosman_season.dat',season(startYear)],['staff.dat',staff],['player.dat',players],...(real===undefined?[]:[['bosman_real_players.dat',log] as [string,Buffer]])],version);
}
const firstPeople:Person[]=[[1,1980,0],[2,1984,1],[3,1985,2],[4,1950,-1]];
const firstSkills=[[1,90,90,90,90],[1,-30,-40,-120,-20],[20,-10,-12,5,8]];
// The first person gives way to an outfield player, the last one to a coach, and a goalkeeper takes a new row.
const laterPeople:Person[]=[[9,1986,0],[2,1984,1],[3,1985,2],[8,1960,-1],[7,1986,3],[6,1985,4]];
const laterSkills=[[2,-50,-45,-125,-31],[1,-28,-40,-120,-20],[20,-10,-12,5,8],[19,-3,-6,9,-5],[0,-21,-20,-120,-30]];
test('averages the skills of the players who came between two saves, without changing them',async()=>{
  for(const version of [3,4]) {
    const before=newcomerFixture(version,firstPeople,firstSkills), after=newcomerFixture(version,laterPeople,laterSkills,1);
    await withSave(before,first=>withSave(after,async later=>{
      assert.deepEqual(await readNewPlayers(first,later),{realPlayers:1,
        newPlayers:{goalkeepers:{players:1,anticipation:-3,decisions:-6,handling:9,positioning:3,reflexes:-5},
          outfield:{players:2,anticipation:-35.5,decisions:-32.5,handling:-122.5,positioning:-1,reflexes:-30.5}},
        birthYears:[{year:1985,players:1},{year:1986,players:2}],
        youngsters:{bornFrom:1981,goalkeepers:{players:1,anticipation:-10,decisions:-12,handling:5,positioning:-1,reflexes:8},
          outfield:{players:1,anticipation:-30,decisions:-40,handling:-120,positioning:-5,reflexes:-20}}});
      assert.deepEqual([await readFile(first),await readFile(later)],[before,after]);
      await assert.rejects(readNewPlayers(later,first),/same career/);
      // Nobody came: no averages are invented.
      const none={players:0,anticipation:null,decisions:null,handling:null,positioning:null,reflexes:null};
      const nobody=await readNewPlayers(first,first);
      assert.deepEqual([nobody.newPlayers,nobody.birthYears],[{goalkeepers:none,outfield:none},[]]);
    }));
  }
});
test('refuses saves of different careers and unknown player layouts',async()=>{
  const strangers=firstPeople.map(([name,year,ref]):Person=>[name+50,year,ref]);
  const first=newcomerFixture(3,firstPeople,firstSkills,2);
  for(const [blob,message] of [[newcomerFixture(3,laterPeople,laterSkills,2,2002),/same career/],[newcomerFixture(3,strangers,firstSkills,2),/nobody in common/],
    [newcomerFixture(3,laterPeople,laterSkills,1),/same career/],
    [newcomerFixture(3,laterPeople,laterSkills,2,2001,s=>s.writeInt32LE(5,97)),/Unsupported player table/],
    [newcomerFixture(3,laterPeople,laterSkills,2,2001,s=>s.writeInt32LE(7,110)),/Unsupported player table/],
    [newcomerFixture(3,laterPeople,laterSkills,2,2001,(_,p)=>p.writeInt32LE(3,70)),/Unsupported player table/],
    [fixture([['bosman_season.dat',season()]]),/staff.dat/]] as [Buffer,RegExp][])
    await withSave(first,a=>withSave(blob,async b=>assert.rejects(readNewPlayers(a,b),message)));
});
