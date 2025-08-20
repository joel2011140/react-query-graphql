export function generateMutation(
  name: string,
  inputs: any,
  responseFields: any,
  params: any
): string {
  const inputVars = Object.keys(inputs).map(key => {
    const type = mapType(inputs[key]);
    return `$${key}: ${type}!`;
  }).join(', ');

  const mutationParams = Object.keys(params).map(key => {
    return `${key}: $${key}`;
  }).join(', ');

  const responseStructure = generateResponseStructure(responseFields);

  // Handle case with no input variables
  const variablesPart = inputVars ? `(${inputVars})` : '';
  const paramsPart = mutationParams ? `(${mutationParams})` : '';

  return `import { gql } from 'graphql-request';

export const ${name.toUpperCase()} = gql\`
  mutation ${name.toUpperCase()}${variablesPart} {
    ${name}${paramsPart} {
      ${responseStructure}
    }
  }
\`;`;
}

function mapType(type: string): string {
  const typeMap: { [key: string]: string } = {
    'string': 'String',
    'number': 'Int',
    'boolean': 'Boolean',
    'array': '[String]',
    'object': 'JSON'
  };
  return typeMap[type.toLowerCase()] || 'String';
}

function generateResponseStructure(fields: any, depth = 0): string {
  let structure = '';
  const indent = '  '.repeat(depth + 2);
  
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value === 'object' && value !== null) {
      structure += `${indent}${key} {\n`;
      structure += generateResponseStructure(value, depth + 1);
      structure += `${indent}}\n`;
    } else {
      structure += `${indent}${key}\n`;
    }
  }
  
  return structure;
}