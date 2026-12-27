import { once } from 'node:events';
import { inventorySaveFolder, launchExistingGame, saveFolder } from './bosman.ts';

async function main() {
  const [command, argument, ...rest] = process.argv.slice(2);
  if (rest.length) throw new Error('Paths containing spaces must be quoted.');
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
  } else if (!command || command === 'help' || command === '--help') {
    console.log('Touchline Legacy — external game companion\n\n' +
      'npm run bosman -- launch "<path to installed Bosman executable>"\n' +
      'npm run bosman -- files "<optional save folder>"');
  } else {
    throw new Error('Unknown command. Run npm run bosman -- help.');
  }
}
main().catch(error => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
