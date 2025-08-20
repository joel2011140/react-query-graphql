export function generateHook(
  name: string,
  inputs: any,
  responseFields: any,
  params: any,
  url: string,
  operationType: string
): string {
  const interfaceName = toPascalCase(name);
  const hookName = `useApi${interfaceName}`;
  
  if (operationType === 'infinite-query') {
    return generateInfiniteQueryHook(name, interfaceName, hookName, inputs, url);
  } else if (operationType === 'mutation') {
    return generateMutationHook(name, interfaceName, hookName, inputs, url);
  } else {
    return generateQueryHook(name, interfaceName, hookName, inputs, url);
  }
}

function generateInfiniteQueryHook(
  name: string,
  interfaceName: string,
  hookName: string,
  inputs: any,
  url: string
): string {
  const hasInputs = Object.keys(inputs).length > 0;
  const inputType = hasInputs ? `I${interfaceName}Input` : '{}';
  const inputParam = hasInputs ? 'input' : '{}';

  return `import request from "graphql-request";
import { ${name.toUpperCase()} } from "./${name}-schema";
import { ${hasInputs ? `I${interfaceName}Input, ` : ''}I${interfaceName}Response } from "./types";
import { useInfiniteQuery } from "@tanstack/react-query";

export const ${hookName} = (${hasInputs ? `input: I${interfaceName}Input` : ''}) => {
  const fetch${interfaceName} = async ({ pageParam = 1 }) => {
    return request<I${interfaceName}Response, ${inputType}>(
      "${url}",
      ${name.toUpperCase()},
      {
        ${hasInputs ? '...input,' : ''}
        page: pageParam,
        perPage: 10,
      }
    );
  };

  const {
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery({
    queryKey: ["${name}", ${hasInputs ? 'input' : ''}],
    queryFn: fetch${interfaceName},
    initialPageParam: 1,
    getNextPageParam: (lastPage) => {
      const current = lastPage?.${name}?.meta?.currentPage ?? 1;
      const last = lastPage?.${name}?.meta?.lastPage ?? 1;
      return current < last ? current + 1 : undefined;
    },
  });

  return {
    data: data?.pages.flatMap((page) => page?.${name}?.data ?? []) ?? [],
    isLoading,
    fetchNextPage,
    hasNextPage,
  };
};`;
}

function generateQueryHook(
  name: string,
  interfaceName: string,
  hookName: string,
  inputs: any,
  url: string
): string {
  const hasInputs = Object.keys(inputs).length > 0;
  const inputType = hasInputs ? `I${interfaceName}Input` : '{}';
  const inputParam = hasInputs ? 'input' : '{}';

  return `import request from "graphql-request";
import { ${name.toUpperCase()} } from "./${name}-schema";
import { ${hasInputs ? `I${interfaceName}Input, ` : ''}I${interfaceName}Response } from "./types";
import { useQuery } from "@tanstack/react-query";

export const ${hookName} = (${hasInputs ? `input: I${interfaceName}Input` : ''}) => {
  const fetch${interfaceName} = async () => {
    return request<I${interfaceName}Response, ${inputType}>(
      "${url}",
      ${name.toUpperCase()},
      ${inputParam}
    );
  };

  const { data, isLoading } = useQuery({
    queryKey: ["${name}", ${hasInputs ? 'input' : ''}],
    queryFn: fetch${interfaceName},
  });

  return {
    data: data?.${name},
    isLoading,
  };
};`;
}

function generateMutationHook(
  name: string,
  interfaceName: string,
  hookName: string,
  inputs: any,
  url: string
): string {
  const hasInputs = Object.keys(inputs).length > 0;
  const inputType = hasInputs ? `I${interfaceName}Input` : '{}';

  return `import request from "graphql-request";
import { ${name.toUpperCase()} } from "./${name}-schema";
import { ${hasInputs ? `I${interfaceName}Input, ` : ''}I${interfaceName}Response } from "./types";
import { useMutation } from "@tanstack/react-query";

export const ${hookName} = () => {
  const mutate${interfaceName} = async (${hasInputs ? `input: I${interfaceName}Input` : ''}) => {
    return request<I${interfaceName}Response, ${inputType}>(
      "${url}",
      ${name.toUpperCase()},
      ${hasInputs ? 'input' : '{}'}
    );
  };

  const { mutate, isLoading } = useMutation({
    mutationFn: mutate${interfaceName},
  });

  return {
    mutate,
    isLoading,
  };
};`;
}

function toPascalCase(str: string): string {
  return str.replace(/(\w)(\w*)/g, (_, first, rest) => 
    first.toUpperCase() + rest.toLowerCase()
  );
}