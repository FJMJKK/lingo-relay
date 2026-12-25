// Stands in for any interactive program: first a question, then a menu that takes single keys.

import readline from 'node:readline';

const input = readline.createInterface({ input: process.stdin, output: process.stdout });
input.question('What is your name? ', (name) => {
  input.close();
  console.log('OK.');
  setTimeout(menu, 1500, name);
});

function menu(name) {
  console.log(`\nWelcome, ${name}.\n\nDelete all files?\n  1. Yes\n  2. No`);
  process.stdin.setRawMode(true).resume().on('data', (key) => {
    if (String(key) === '2') console.log('\nNothing was deleted.');
    else if (/[1\r\n]/.test(String(key))) console.log('\nEverything was deleted!');
    else return;
    process.stdin.setRawMode(false).pause();
  });
}
