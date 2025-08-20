import * as fs from 'fs';
import * as path from 'path';

interface LocaleStrings {
  [key: string]: string;
}

let locales: { [key: string]: LocaleStrings } = {};
let currentLang: string = 'pt';

export function loadLocales(): void {
  const localesPath = path.join(__dirname, '../locales');
  
  if (!fs.existsSync(localesPath)) {
    return;
  }

  const files = fs.readdirSync(localesPath);
  
  files.forEach(file => {
    if (file.endsWith('.json')) {
      const lang = file.split('.')[0];
      const content = fs.readFileSync(path.join(localesPath, file), 'utf8');
      locales[lang] = JSON.parse(content);
    }
  });
}

export function setLanguage(lang: string): void {
  if (locales[lang]) {
    currentLang = lang;
  }
}

export function t(key: string): string {
  return locales[currentLang]?.[key] || key;
}

// Load locales on import
loadLocales();