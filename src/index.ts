#!/usr/bin/env node
import { Command } from 'commander';
import { generateCommand } from './commands/generate';
import { initCommand } from './commands/init';

const program = new Command();

program
  .name('graphql-codegen')
  .version('1.0.0');

program
  .command('init')
  .description('Initialize configuration file')
  .action(initCommand);

program
  .command('generate')
  .description('Generate GraphQL operations and types')
  .option('-n, --name <name>', 'Operation name')
  .option('-t, --type <type>', 'Operation type', 'query')
  .option('-i, --input <json>', 'Input fields (JSON)')
  .option('-r, --response <json>', 'Response fields (JSON)')
  .option('-p, --params <json>', 'Parameters (JSON)')
  .option('-u, --url <url>', 'API URL')
  .option('--infinite', 'Generate infinite query')
  .option('-o, --output <dir>', 'Output directory', 'src/graphql')
  .option('-c, --with-component', 'Generate component example', true)
  .action(generateCommand);

program.parse();
