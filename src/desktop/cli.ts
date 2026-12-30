import { once } from 'node:events';
import { readFile } from 'node:fs/promises';
import { inspectSave, readClubSquad, readDivisions, readFinances, compareFinances, readCondition, readRetirements, readManagerStyles, readNewPlayers } from '../companion/save-inspect.ts';
import { validateHistoryPack, dueEvents } from '../companion/history.ts';
import { inventorySaveFolder, launchExistingGame, saveFolder } from './bosman.ts';

async function main() {
  const [command, argument, ...rest] = process.argv.slice(2);
  if (!['timeline','squad','divisions','finances','condition','styles','newcomers'].includes(command??'') && rest.length) throw new Error('Paths containing spaces must be quoted.');
  if (command === 'launch') {
    if (!argument) throw new Error('Specify the executable path of your existing installation.');
    const game = await launchExistingGame(argument);
    // Attach exit/error handlers immediately; the installed game remains a separate process.
    game.once('spawn', () => console.log('Installed game process started. Touchline Legacy does not simulate its matches.'));
    const [code, signal] = await once(game, 'exit');
    if (signal) throw new Error('Game process ended with signal ' + signal);
    process.exitCode = typeof code === 'number' ? code : 1;
  } else if (command === 'files') {
    const folder = argument ?? saveFolder();
    console.log('Local folder: ' + folder);
    const files = await inventorySaveFolder(folder);
    console.table(files);
    console.log('Inventory only: file types and career data have not been decoded.');
  } else if (command === 'inspect') {
    if(!argument) throw new Error('Specify a .sav file.');
    console.log(JSON.stringify(await inspectSave(argument),null,2));
    console.log('Read-only metadata; squad, matches and finances are not decoded.');
  } else if (command === 'squad') {
    if(!argument || rest.length!==1) throw new Error('Specify the save and exact club name in quotes.');
    const result=await readClubSquad(argument,rest[0]);
    console.log(result.club+' — '+result.players.length+' resolved roster names');
    console.table(result.players);
    for(const warning of result.warnings) console.warn(warning+' ('+result.unresolvedReferences+' references)');
  } else if (command === 'divisions') {
    if(!argument || rest.length>1) throw new Error('Specify the save and, if you want only one, its exact division name in quotes.');
    for(const d of await readDivisions(argument,rest[0])) {
      console.log(d.division+' — '+d.clubs.length+' clubs');
      for(const c of d.joined)console.log('  + '+c.club+' (from '+(c.from??'not recorded')+')');
      for(const c of d.left)console.log('  - '+c.club+' (to '+(c.to??'not recorded')+')');
    }
    console.log('Read-only: changes since the season before, as the save records them.');
  } else if (command === 'finances') {
    if(!argument || rest.length<1 || rest.length>2) throw new Error('Specify the save, the exact division name and, to compare, a second save, each in quotes.');
    const state=(rule:boolean|null)=>rule===null?'not confirmed':rule?'on':'off';
    const rules=async(path:string)=>{
      const {inflation,firstSeasonTickets,noDividends}=await inspectSave(path);
      return 'inflation rule: '+state(inflation)+'; first-season ticket money: '+state(firstSeasonTickets)+'; no dividends: '+state(noDividends);
    };
    const report=await readFinances(argument,rest[0]);
    console.log(report.division+' — '+report.clubs.length+' clubs, '+report.inDebt+' in debt; '+await rules(argument));
    if(rest[1]===undefined)
      console.table([...report.clubs,{club:'Median',...report.medians},{club:'Total',...report.totals}]);
    else {
      const compared=compareFinances(report,await readFinances(rest[1],rest[0]));
      console.log('Second save — '+await rules(rest[1]));
      console.table(compared.clubs);
      console.log('Second minus first: median '+compared.medianDifference+', total '+compared.totalDifference);
      if(compared.onlyHere.length)console.log('Only in the first save: '+compared.onlyHere.join(', '));
      if(compared.onlyThere.length)console.log('Only in the second save: '+compared.onlyThere.join(', '));
      console.log('Compare saves of the same in-game date: this command does not read the date.');
    }
    console.log('Read-only: pounds as the save holds them, before any currency chosen in the game.');
  } else if (command === 'condition') {
    if(!argument || rest.length!==1) throw new Error('Specify the save and the exact division name in quotes.');
    const report=await readCondition(argument,rest[0]);
    const {fitnessFix}=await inspectSave(argument);
    console.log(report.division+' — '+report.players+' players, average condition '+report.average+'%; more real fitness rule: '
      +(fitnessFix===null?'not confirmed':fitnessFix?'on':'off'));
    console.table(report.clubs);
    if(report.unresolvedReferences)console.warn(report.unresolvedReferences+' squad references could not be resolved; omitted, not guessed.');
    console.log('Read-only: condition as the save holds it, with reserves and youths. This command does not read the in-game date.');
  } else if (command === 'retirements') {
    if(!argument) throw new Error('Specify a .sav file.');
    const report=await readRetirements(argument);
    const {managersRetireLater}=await inspectSave(argument);
    console.log('Put down to retire: '+report.players+' players and '+report.staff.length+' other staff; managers retire later rule: '
      +(managersRetireLater===null?'not confirmed':managersRetireLater?'on':'off'));
    console.table(report.staff.map(p=>({...p,name:p.name??'not resolved',club:p.club??'none'})));
    console.log('Read-only: the list as the save holds it. The game adds people during the season. It is hidden information: the profile screen does not show it. This command does not read the in-game date.');
  } else if (command === 'styles') {
    if(!argument || rest.length!==1) throw new Error('Specify the save and the exact division name, each in quotes.');
    const report=await readManagerStyles(argument,rest[0]);
    const {managerStyleFix}=await inspectSave(argument);
    console.log(report.division+' — '+report.managers.length+' managers; manager style rule: '
      +(managerStyleFix===null?'not confirmed':managerStyleFix?'on':'off'));
    console.table([...report.managers.map(m=>({...m,manager:m.manager??'not resolved'})),{club:'Average',manager:'',...report.averages}]);
    if(report.withoutManager.length)console.log('No computer manager: '+report.withoutManager.join(', '));
    console.log('Read-only: styles from 1 to 20, as the save holds them. This command does not read the in-game date.');
  } else if (command === 'newcomers') {
    if(!argument || rest.length!==1) throw new Error('Specify the first and the later save of the same career, each in quotes.');
    const report=await readNewPlayers(argument,rest[0]);
    const {regenFreshSkills,regenFixes}=await inspectSave(rest[0]);
    const state=(rule:boolean|null)=>rule===null?'not confirmed':rule?'on':'off';
    console.log('Players who came between the two saves; fresh skills rule: '+state(regenFreshSkills)+'; regen fixes rule: '+state(regenFixes));
    const {newPlayers,youngsters}=report;
    console.table([{group:'New goalkeepers',...newPlayers.goalkeepers},{group:'New outfield players',...newPlayers.outfield},
      ...(youngsters?[{group:'First save, goalkeepers born from '+youngsters.bornFrom,...youngsters.goalkeepers},
        {group:'First save, outfield born from '+youngsters.bornFrom,...youngsters.outfield}]:[])]);
    if(report.birthYears.length)console.log('New players by year of birth: '+report.birthYears.map(b=>b.year+': '+b.players).join(', '));
    if(report.realPlayers!==null)console.log('Real players who came in since the career began, as the later save counts them: '+report.realPlayers);
    console.log('Read-only: averages of the numbers that the save holds, about -128 to 127. They are not the 1 to 20 of the profile screen, which also depends on ability.');
  } else if (command === 'timeline') {
    if(!argument || rest.length!==2) throw new Error('Pass the timeline JSON path, previous date and snapshot date (YYYY-MM-DD).');
    const pack=validateHistoryPack(JSON.parse(await readFile(argument,'utf8')));
    console.table(dueEvents(pack,rest[0],rest[1]).map(e=>({date:e.effectiveDate,kind:e.kind,title:e.title,source:e.provenance.type})));
    console.log('Planning notices only; no changes were made to the game.');
  } else if (!command || command === 'help' || command === '--help') {
    console.log('Touchline Legacy — external game companion\n\n' +
      'npm run bosman -- launch "<path to installed Bosman executable>"\n' +
      'npm run bosman -- files "<optional save folder>"\n' +
      'npm run bosman -- inspect "<career.sav>"\n' +
      'npm run bosman -- squad "<career.sav>" "<full club name>"\n' +
      'npm run bosman -- divisions "<career.sav>" "<optional division name>"\n' +
      'npm run bosman -- finances "<career.sav>" "<division name>" "<optional second career.sav>"\n' +
      'npm run bosman -- condition "<career.sav>" "<division name>"\n' +
      'npm run bosman -- retirements "<career.sav>"\n' +
      'npm run bosman -- styles "<career.sav>" "<division name>"\n' +
      'npm run bosman -- newcomers "<first.sav>" "<later.sav>"\n' +
      'npm run bosman -- timeline "<timeline.json>" YYYY-MM-DD YYYY-MM-DD');
  } else {
    throw new Error('Unknown command. Run npm run bosman -- help.');
  }
}
main().catch(error => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
