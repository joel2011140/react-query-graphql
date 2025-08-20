import * as fs from 'fs';
import * as path from 'path';

export async function saveFiles(
  outputDir: string,
  name: string,
  schemaContent: string,
  typesContent: string,
  hookContent: string,
  componentContent: string
): Promise<void> {
  // Create directory if it doesn't exist
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Save schema file
  const schemaPath = path.join(outputDir, `${name}-schema.ts`);
  fs.writeFileSync(schemaPath, schemaContent);

  // Save types file
  const typesPath = path.join(outputDir, `${name}-types.ts`);
  fs.writeFileSync(typesPath, typesContent);

  // Create api directory if it doesn't exist
  const apiDir = path.join(outputDir, 'api');
  if (!fs.existsSync(apiDir)) {
    fs.mkdirSync(apiDir, { recursive: true });
  }

  // Save hook file
  const hookPath = path.join(apiDir, `use-api-${name}.ts`);
  fs.writeFileSync(hookPath, hookContent);

  // Save component example file if content exists
  if (componentContent) {
    const componentPath = path.join(outputDir, `${name}-example.tsx`);
    fs.writeFileSync(componentPath, componentContent);
  }
}