export function generateComponentExample(
  name: string,
  operationType: string,
  isInfinite: boolean
): string {
  const interfaceName = toPascalCase(name);
  const hookName = `useApi${interfaceName}`;
  
  if (isInfinite) {
    return generateInfiniteComponentExample(name, interfaceName, hookName);
  } else if (operationType === 'mutation') {
    return generateMutationComponentExample(name, interfaceName, hookName);
  } else {
    return generateQueryComponentExample(name, interfaceName, hookName);
  }
}

function generateInfiniteComponentExample(
  name: string,
  interfaceName: string,
  hookName: string
): string {
  return `import React, { useState } from "react";
import useInfiniteScroll from "react-infinite-scroll-hook";
import { useDebounce } from "@uidotdev/usehooks";
import { ${hookName} } from "./api/use-api-${name}";
import { BaseInput } from "../../components/shared/BaseInput/BaseInput";
import Spinner from "../../components/Spinner/Spinner";
import { NoResults } from "../../components/NoResults/NoResults";

export function ${interfaceName}List() {
  const [searchQuery, setSearchQuery] = useState("");
  const filter = useDebounce(searchQuery, 400);

  const { data, isLoading, fetchNextPage, hasNextPage } =
    ${hookName}({ filter });

  const [infiniteRef] = useInfiniteScroll({
    loading: isLoading,
    hasNextPage,
    onLoadMore: fetchNextPage,
    disabled: !hasNextPage,
    rootMargin: "0px 0px 200px 0px",
  });

  const hasData = data && data.length > 0;

  return (
    <div className="w-full flex flex-col gap-4">
      {/* Fixed search field */}
      <div className="w-full sticky top-0 bg-[#F1F5F9] z-10 p-2">
        <BaseInput
          className="bg-white w-full h-[2.25rem] rounded-[0.75rem]"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search..."
        />
      </div>

      {(hasData || isLoading) && (
        <span className="font-medium text-[0.875rem]">
          Results
        </span>
      )}

      <div className="flex flex-col items-center gap-2">
        {!hasData && !isLoading ? (
          <NoResults />
        ) : (
          data?.map((item) => (
            <div key={item?.id}>
              {/* Render your item here */}
              {item?.name}
            </div>
          ))
        )}
      </div>

      <div ref={infiniteRef}>
        {isLoading && <Spinner className="!mx-auto" />}
      </div>
    </div>
  );
}`;
}

function generateQueryComponentExample(
  name: string,
  interfaceName: string,
  hookName: string
): string {
  return `import React from "react";
import { ${hookName} } from "./api/use-api-${name}";
import Spinner from "../../components/Spinner/Spinner";
import { NoResults } from "../../components/NoResults/NoResults";

export function ${interfaceName}List() {
  const { data, isLoading } = ${hookName}({});

  const hasData = data && data.length > 0;

  return (
    <div className="w-full flex flex-col gap-4">
      {isLoading ? (
        <Spinner className="!mx-auto" />
      ) : !hasData ? (
        <NoResults />
      ) : (
        data?.map((item) => (
          <div key={item?.id}>
            {/* Render your item here */}
            {item?.name}
          </div>
        ))
      )}
    </div>
  );
}`;
}

function generateMutationComponentExample(
  name: string,
  interfaceName: string,
  hookName: string
): string {
  return `import React, { useState } from "react";
import { ${hookName} } from "./api/use-api-${name}";
import { BaseInput } from "../../components/shared/BaseInput/BaseInput";
import { BaseButton } from "../../components/shared/BaseButton/BaseButton";
import Spinner from "../../components/Spinner/Spinner";

export function ${interfaceName}Form() {
  const [formData, setFormData] = useState({});
  const { mutate, isLoading } = ${hookName}();

  const handleSubmit = (e) => {
    e.preventDefault();
    mutate(formData);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
      {/* Add your form fields here */}
      <BaseInput
        name="name"
        placeholder="Name"
        onChange={handleChange}
      />
      
      <BaseButton type="submit" disabled={isLoading}>
        {isLoading ? <Spinner size="sm" /> : "Submit"}
      </BaseButton>
    </form>
  );
}`;
}

function toPascalCase(str: string): string {
  return str.replace(/(\w)(\w*)/g, (_, first, rest) => 
    first.toUpperCase() + rest.toLowerCase()
  );
}