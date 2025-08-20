export function generateTypes(
  name: string,
  inputs: any,
  responseFields: any,
  operationType: string
): string {
  const interfaceName = toPascalCase(name);
  
  let types = `export interface I${interfaceName}ApiResponse<T> {
  data?: T[];
  meta?: {
    currentPage?: number;
    perPage?: number;
    lastPage?: number;
    total?: number;
  };
}\n\n`;

  // Generate input interfaces only if there are inputs
  if (Object.keys(inputs).length > 0) {
    types += generateInputInterfaces(name, inputs);
  }
  
  // Generate response interfaces
  types += generateResponseInterfaces(name, responseFields, operationType);
  
  return types;
}

function generateInputInterfaces(name: string, inputs: any): string {
  const interfaceName = toPascalCase(name);
  let result = `export interface I${interfaceName}Input {\n`;
  
  for (const [key, type] of Object.entries(inputs)) {
    const tsType = mapToTsType(type as string);
    result += `  ${key}?: ${tsType};\n`;
  }
  
  result += '}\n\n';
  return result;
}

function generateResponseInterfaces(name: string, responseFields: any, operationType: string): string {
  const interfaceName = toPascalCase(name);
  let result = '';
  
  if (operationType === 'infinite-query') {
    result += `export interface I${interfaceName}Response {
  ${name}?: I${interfaceName}ApiResponse<I${interfaceName}Data>;
}\n\n`;
    
    result += `export interface I${interfaceName}Data {\n`;
  } else {
    result += `export interface I${interfaceName}Response {\n`;
  }
  
  result += generateInterfaceBody(responseFields, 1);
  result += '}\n\n';
  
  return result;
}

function generateInterfaceBody(fields: any, depth: number): string {
  let result = '';
  const indent = '  '.repeat(depth);
  
  for (const [key, value] of Object.entries(fields)) {
    if (typeof value === 'object' && value !== null) {
      const interfaceName = toPascalCase(key);
      result += `${indent}${key}?: {\n`;
      result += generateInterfaceBody(value, depth + 1);
      result += `${indent}};\n`;
    } else {
      const tsType = mapToTsType(value as string);
      result += `${indent}${key}?: ${tsType};\n`;
    }
  }
  
  return result;
}

function mapToTsType(type: string): string {
  const typeMap: { [key: string]: string } = {
    'string': 'string',
    'number': 'number',
    'boolean': 'boolean',
    'array': 'any[]',
    'object': 'any'
  };
  return typeMap[type.toLowerCase()] || 'any';
}

function toPascalCase(str: string): string {
  return str.replace(/(\w)(\w*)/g, (_, first, rest) => 
    first.toUpperCase() + rest.toLowerCase()
  );
}