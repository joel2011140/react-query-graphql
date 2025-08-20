import * as readline from 'readline';
import { setLanguage } from './i18n';

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

export async function askLanguage(): Promise<string> {
  return new Promise((resolve) => {
    console.log('Please select your language / Por favor selecione seu idioma:');
    console.log('1. English');
    console.log('2. Português');
    
    rl.question('Enter your choice (1-2) / Digite sua escolha (1-2): ', (answer) => {
      if (answer === '2') {
        setLanguage('pt');
        resolve('pt');
      } else {
        setLanguage('en');
        resolve('en');
      }
    });
  });
}

export async function askQuestion(question: string): Promise<string> {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

export function closePrompt(): void {
  rl.close();
}