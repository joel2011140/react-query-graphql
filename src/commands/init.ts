
import * as fs from 'fs';
import * as path from 'path';
import { t } from '../utils/i18n';

export async function initCommand(): Promise<void> {
  try {
    const config = {
      defaultOutput: 'src/graphql',
      withComponent: true,
      defaultLanguage: 'pt'
    };

    const configPath = path.join(process.cwd(), 'graphql-codegen.config.json');
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    
    console.log(t('success.configCreated'));
  } catch (error) {
    console.error(t('errors.configFailed'), error instanceof Error ? error.message : 'Unknown error');
  }
}