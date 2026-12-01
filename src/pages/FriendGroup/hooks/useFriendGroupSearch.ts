import { useMemo, useState } from "react";

import { useFriendSearchQuery } from "@/hooks/queries/useFriendQueries";
import useDebounce from "@/hooks/ui/useDebounce";

import { isValidFriend, isValidGroup } from "../friendGroupListEntries";

// 입력이 안정된 검색어만 조회하고 첫 실패와 캐시가 있는 재조회 실패를 구분한다.
export function useFriendGroupSearch() {
  const [keyword, setKeyword] = useState("");
  const searchTerm = keyword.trim();
  const debouncedKeyword = useDebounce(searchTerm, 500);
  const isCurrentSearch =
    Boolean(searchTerm) && searchTerm === debouncedKeyword;
  const {
    data: searchResult,
    isLoading: isSearchLoading,
    isError: isSearchError,
  } = useFriendSearchQuery(debouncedKeyword, isCurrentSearch);
  const showSearchSpinner =
    Boolean(searchTerm) && (!isCurrentSearch || isSearchLoading);
  const showSearchError = isCurrentSearch && isSearchError;
  const searchFailed = showSearchError && searchResult === undefined;
  const searchResultGroups = useMemo(
    () =>
      Array.isArray(searchResult?.groups)
        ? searchResult.groups.filter(isValidGroup)
        : [],
    [searchResult]
  );
  const searchResultMembers = useMemo(
    () =>
      Array.isArray(searchResult?.members)
        ? searchResult.members.filter(isValidFriend)
        : [],
    [searchResult]
  );

  return {
    keyword,
    setKeyword,
    searchTerm,
    showSearchSpinner,
    showSearchError,
    searchFailed,
    searchResultGroups,
    searchResultMembers,
  };
}
