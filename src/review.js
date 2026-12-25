import { read } from './conversation.js';
import { languageName } from './languages.js';
import { fillPrompt } from './prompts.js';
import { ask } from './service.js';

const GROUP = 20; // Small groups are easier to check carefully.
const TIME_LIMIT = 600;

// Prints a saved conversation side by side, then asks the translation service to look for mistakes.
export async function review(file, service) {
  const [languages, ...messages] = read(file);
  if (!messages.length) throw new Error(`There are no messages in ${file} yet.`);

  messages.forEach(({ original, translation, doubts = [] }, index) => {
    console.log(`${index + 1}. ${original}\n   ${translation}`);
    for (const doubt of doubts) console.log(`   ! ${doubt}`);
  });

  if (service.translateOnly) {
    console.log(`\n${service.model} can only translate. To look for mistakes, add another service, such as: --service deepseek`);
    return;
  }

  console.log('\nLooking for mistakes...');
  for (let first = 0; first < messages.length; first += GROUP) {
    const numbered = messages
      .slice(first, first + GROUP)
      .map(({ original, translation }, index) => `${first + index + 1}. ${original}\n= ${translation}`);
    const prompt = fillPrompt('review.md', {
      language: languageName(languages.me),
      messages: numbered.join('\n\n'),
    });
    // Speed doesn't matter here, so the service may reason as long as it normally would.
    console.log(await ask({ ...service, extra: undefined }, prompt, TIME_LIMIT));
  }
}
