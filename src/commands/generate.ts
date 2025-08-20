import { generateQuery } from '../generators/query';
import { generateComponentExample } from '../generators/component';
import { saveFiles } from '../utils/file';
import { askLanguage, askQuestion, closePrompt } from '../utils/prompt';
import { t } from '../utils/i18n';
import { generateTypes } from '../generators/types';
import { generateHook } from '../generators/hook';
import { generateMutation } from '../generators/mutation';
import { generateInfiniteQuery } from '../generators/infinite-query';

interface GenerateOptions {
  name: string;
  type: string;
  input: string;
  response: string;
  params: string;
  url: string;
  infinite: boolean;
  output: string;
  withComponent: boolean;
}

export async function generateCommand(options: GenerateOptions): Promise<void> {
  try {
    // Ask for language if not provided via flags
    await askLanguage();
    
    // If name is not provided, ask for it
    if (!options.name) {
      options.name = await askQuestion(t('prompts.enterName'));
    }

    // If input is not provided, ask for it
    if (!options.input) {
      options.input = await askQuestion(t('prompts.enterInput'));
    }

    // If response is not provided, ask for it
    if (!options.response) {
      options.response = await askQuestion(t('prompts.enterResponse'));
    }

    // If params is not provided, ask for it
    if (!options.params) {
      options.params = await askQuestion(t('prompts.enterParams'));
    }

    // If url is not provided, ask for it
    if (!options.url) {
      options.url = await askQuestion(t('prompts.enterUrl'));
    }

    // If output is default, ask if user wants to change it
    if (options.output === 'src/graphql') {
      const changeOutput = await askQuestion(t('prompts.changeOutput'));
      if (changeOutput.toLowerCase() === 'y' || changeOutput.toLowerCase() === 'yes') {
        options.output = await askQuestion(t('prompts.enterOutput'));
      }
    }

    // Parse inputs
    const inputs = options.input ? JSON.parse(options.input) : {};
    const responseFields = options.response ? JSON.parse(options.response) : {};
    const params = options.params ? JSON.parse(options.params) : {};

    let schemaContent: string;
    let typesContent: string;
    let hookContent: string;
    let componentContent: string = '';

    if (options.type === 'mutation') {
      schemaContent = generateMutation(options.name, inputs, responseFields, params);
      typesContent = generateTypes(options.name, inputs, responseFields, 'mutation');
      hookContent = generateHook(options.name, inputs, responseFields, params, options.url, 'mutation');
    } else {
      if (options.infinite) {
        schemaContent = generateInfiniteQuery(options.name, inputs, responseFields, params);
        typesContent = generateTypes(options.name, inputs, responseFields, 'infinite-query');
        hookContent = generateHook(options.name, inputs, responseFields, params, options.url, 'infinite-query');
      } else {
        schemaContent = generateQuery(options.name, inputs, responseFields, params);
        typesContent = generateTypes(options.name, inputs, responseFields, 'query');
        hookContent = generateHook(options.name, inputs, responseFields, params, options.url, 'query');
      }
    }

    if (options.withComponent) {
      componentContent = generateComponentExample(options.name, options.type, options.infinite);
    }

    // Save files
    await saveFiles(
      options.output,
      options.name,
      schemaContent,
      typesContent,
      hookContent,
      componentContent
    );

    console.log(t('success.generated').replace('{name}', options.name));
  } catch (error) {
    console.error(t('errors.generationFailed'), error instanceof Error ? error.message : 'Unknown error');
  } finally {
    closePrompt();
  }
}