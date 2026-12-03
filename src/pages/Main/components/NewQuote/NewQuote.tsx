import axios from "axios";
import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";

import tagCheckboxCheckedIcon from "@/assets/icons/quote-feed/tag-checkbox-checked.svg";
import tagCheckboxUncheckedIcon from "@/assets/icons/quote-feed/tag-checkbox-unchecked.svg";
import Search from "@/components/Search/Search";
import Spinner from "@/components/Spinner/Spinner";
import ToastModal from "@/components/ToastModal/ToastModal";
import { isPortfolio } from "@/demo/mode";
import { useFriendsQuery } from "@/hooks/queries/useFriendQueries";
import { useMyProfileQuery } from "@/hooks/queries/useProfileQueries";
import {
  useCreateQuoteMutation,
  useQuoteTagRequestsQuery,
  useSaveQuoteTagsMutation,
} from "@/hooks/queries/useQuoteQueries";
import type { CreatedQuote } from "@/types/feed.type";
import { getQuoteInputError } from "@/utils/quote/quoteInput";
import { getTagCandidates, hasInvalidTagSelection } from "@/utils/quote/quoteTags";

import * as S from "./NewQuote.styles";

interface NewQuoteProps {
  quote: CreatedQuote;
  mode?: "create" | "fix"; // fix일 때만 명시적으로 추가하도록
  onBack?: () => void;
  onSaved?: () => void;
  onSubmittingChange?: (pending: boolean) => void;
}

// 게시 전 친구를 태그하거나 기존 명언의 태그와 요청을 수정한다.
export default function NewQuote({
  quote,
  mode = "create",
  onBack,
  onSaved,
  onSubmittingChange,
}: NewQuoteProps) {
  const submissionLock = useRef(false);
  const [selectedIdsDraft, setSelectedIdsDraft] = useState<number[] | null>(
    null
  );
  const [keyword, setKeyword] = useState("");
  const [showRequests, setShowRequests] = useState(true);
  const [showErrorToast, setShowErrorToast] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const {
    data: friends = [],
    isSuccess: areFriendsReady,
    isError: isFriendsError,
  } = useFriendsQuery();
  const { data: myProfile, isSuccess: isProfileReady } = useMyProfileQuery();
  const { data: tagRequests = [], isError: isRequestsError, isSuccess: areRequestsReady } = useQuoteTagRequestsQuery(
    mode === "fix" ? quote.id : undefined
  );
  const { mutateAsync: createQuote, isPending: isCreatingQuote } =
    useCreateQuoteMutation();
  const { mutateAsync: saveTags, isPending: isUpdatingQuoteTags } =
    useSaveQuoteTagsMutation();
  const tagCandidates = useMemo(
    () => getTagCandidates(friends, mode === "fix" ? quote.tags ?? [] : [], myProfile?.id, mode === "fix" ? tagRequests : []),
    [friends, mode, quote.tags, myProfile?.id, tagRequests]
  );
  const initialSelectedIds = useMemo(() => {
    if (mode !== "fix") {
      return [];
    }

    return (quote.tags ?? []).map((tag) => tag.memberId).filter((id) => id !== myProfile?.id);
  }, [mode, quote.tags, myProfile?.id]);
  const selectedIds = selectedIdsDraft ?? initialSelectedIds;
  const selectedFriends = tagCandidates.filter((friend) =>
    selectedIds.includes(friend.id)
  );
  const tagPickerReady = areFriendsReady && (mode !== "fix" || areRequestsReady);
  const tagPickerError = isFriendsError || (mode === "fix" && isRequestsError);
  const showTagPicker = tagPickerReady && !tagPickerError;
  const isSubmitting = isCreatingQuote || isUpdatingQuoteTags;
  const requesterIds = new Set(tagRequests.map((request) => request.requesterId));
  const hasRequests =
    mode === "fix" && tagCandidates.some((friend) => requesterIds.has(friend.id));
  const requestsActive = hasRequests && showRequests;
  const searchTerm = keyword.trim().toLowerCase();
  const filteredFriends = tagCandidates.filter(
    (friend) =>
      (!hasRequests || requesterIds.has(friend.id) === requestsActive) &&
      friend.nickname.toLowerCase().includes(searchTerm)
  );

  const toggleSelect = (id: number) => {
    if (isSubmitting) return;
    if (selectedIds.includes(id)) {
      setSelectedIdsDraft(selectedIds.filter((item) => item !== id));
    } else {
      setSelectedIdsDraft([...selectedIds, id]);
    }
  };

  const navigate = useNavigate();

  const handleSubmit = async () => {
    if (isSubmitting || submissionLock.current) return;
    if (mode === "create") {
      const error = getQuoteInputError(quote.content, "quote") ??
        (typeof quote.originalContent === "string"
          ? getQuoteInputError(quote.originalContent, "ai")
          : null);
      if (error) {
        setErrorMessage(error);
        setShowErrorToast(true);
        return;
      }
    }
    if (!areFriendsReady || !isProfileReady || !myProfile) {
      setErrorMessage("친구 또는 내 정보를 불러오지 못했어요.");
      setShowErrorToast(true);
      return;
    }
    if (mode === "fix" && !areRequestsReady) {
      setErrorMessage("태그 요청을 불러오지 못했어요.");
      setShowErrorToast(true);
      return;
    }
    // 요청자는 수락 API를 통해 처리하므로 일반 태그 추가 검증에서 분리한다.
    const directIds = mode === "fix" ? selectedIds.filter((id) => !requesterIds.has(id)) : selectedIds;
    if (selectedIds.includes(myProfile.id) || hasInvalidTagSelection(directIds, friends, mode === "fix" ? quote.tags ?? [] : [], myProfile.id)) {
      setErrorMessage("새 태그는 친구만 선택할 수 있어요.");
      setShowErrorToast(true);
      return;
    }
    if (mode === "fix" && !Array.isArray(quote.tags)) {
      setErrorMessage("태그 정보를 불러오지 못했어요.");
      setShowErrorToast(true);
      return;
    }
    const quoteId = quote.id;
    if (mode === "fix" && quoteId === undefined) {
      setErrorMessage("유효하지 않은 명언입니다.");
      setShowErrorToast(true);
      return;
    }

    submissionLock.current = true;
    onSubmittingChange?.(true);
    try {
      if (mode === "fix" && quoteId !== undefined) {
        await saveTags({ quoteId, selectedIds, requests: tagRequests });
        onSaved?.();
      } else {
        await createQuote({
          content: quote.content,
          originalContent: quote.originalContent,
          summary: quote.summary,
          authorName: quote.authorName,
          authorBirthYear: quote.authorBirthYear,
          taggedMemberIds: selectedIds,
        });
        navigate("/home", { replace: true });
      }
    } catch (error) {
      const alreadyPublished =
        isPortfolio && mode === "create" &&
        axios.isAxiosError(error) && error.response?.status === 409;
      setErrorMessage(
        alreadyPublished
          ? "오늘 이미 명언을 작성했어요."
          : mode === "fix"
            ? "태그 저장이 완료되지 않았어요."
            : "글 작성에 실패했어요."
      );
      setShowErrorToast(true);
    } finally {
      submissionLock.current = false;
      onSubmittingChange?.(false);
    }
  };

  return (
    <S.Container>
      <ToastModal
        isVisible={showErrorToast}
        text={errorMessage}
        errorMessage={tagPickerError ? "태그 정보를 불러오지 못했어요." : ""}
        onClose={() => setShowErrorToast(false)}
      />
      <S.TagBox>
        <S.Title>친구 태그</S.Title>
        <S.Description>
          나중에 태그를 추가하거나 수정할 수 있어요.
        </S.Description>
        {!tagPickerReady && !tagPickerError && (
          <Spinner inline tone="primary" label="친구 목록을 불러오는 중입니다." />
        )}
        {showTagPicker && tagCandidates.length === 0 && (
          <S.EmptyBox>
            <S.EmptyTitle>태그할 수 있는 친구가 없어요.</S.EmptyTitle>
            <S.EmptyDescription>
              친구를 추가하고 나중에 태그를 추가할 수 있어요.
            </S.EmptyDescription>
          </S.EmptyBox>
        )}
        {showTagPicker && tagCandidates.length > 0 && (
          <>
            <Search
              label="태그할 친구 검색"
              placeholder="태그할 친구를 검색하세요"
              value={keyword}
              disabled={isSubmitting}
              onChange={(e) => setKeyword(e.target.value)}
              onClear={() => setKeyword("")}
            />
            <S.TagScrollArea>
              <S.SelectedList $isEmpty={selectedFriends.length === 0}>
                {selectedFriends.map((friend) => (
                  <S.SelectedUser key={friend.id}>
                    <S.SelectedAvatar>
                      {friend.profileImage ? (
                        <img src={friend.profileImage} alt="" />
                      ) : (
                        <span>Q</span>
                      )}
                    </S.SelectedAvatar>
                    <S.RemoveSelectedButton
                      type="button"
                      aria-label={`${friend.nickname} 태그 제거`}
                      disabled={isSubmitting}
                      onClick={() => toggleSelect(friend.id)}
                    >
                      ×
                    </S.RemoveSelectedButton>
                    <span>{friend.nickname}</span>
                  </S.SelectedUser>
                ))}
              </S.SelectedList>
              {hasRequests && (
                <S.TagTabs role="group" aria-label="태그 목록 보기">
                  <S.TagTab
                    type="button"
                    aria-pressed={!requestsActive}
                    onClick={() => setShowRequests(false)}
                  >
                    친구
                  </S.TagTab>
                  <S.TagTab
                    type="button"
                    aria-pressed={requestsActive}
                    onClick={() => setShowRequests(true)}
                  >
                    태그 요청
                  </S.TagTab>
                </S.TagTabs>
              )}
              <S.TagList>
                {filteredFriends.length === 0 && (
                  <S.Description role="status">
                    {searchTerm ? "검색 결과가 없습니다." : "태그할 수 있는 친구가 없어요."}
                  </S.Description>
                )}
                {filteredFriends.map((friend, index) => {
                  const isSelected = selectedIds.includes(friend.id);
                  const isLast = index === filteredFriends.length - 1;

                  return (
                    <S.TagItem
                      key={friend.id}
                      type="button"
                      aria-pressed={isSelected}
                      disabled={isSubmitting}
                      $showBorder={!isLast}
                      onClick={() => toggleSelect(friend.id)}
                    >
                      {friend.profileImage ? (
                        <S.ProfileImg src={friend.profileImage} alt="" />
                      ) : (
                        <S.DefaultProfileImg>Q</S.DefaultProfileImg>
                      )}
                      <S.UserBox>
                        <S.Username>{friend.nickname}</S.Username>
                        <S.Intro>{friend.introduction}</S.Intro>
                      </S.UserBox>
                      <S.Checkbox>
                        <img
                          src={
                            isSelected
                              ? tagCheckboxCheckedIcon
                              : tagCheckboxUncheckedIcon
                          }
                          alt=""
                        />
                      </S.Checkbox>
                    </S.TagItem>
                  );
                })}
              </S.TagList>
            </S.TagScrollArea>
          </>
        )}
      </S.TagBox>
      <S.ActionBar $single={mode === "fix"}>
        {mode === "create" && (
          <S.ActionButton type="button" disabled={isSubmitting} onClick={onBack}>
            뒤로가기
          </S.ActionButton>
        )}
        <S.ActionButton
          type="button"
          disabled={isSubmitting || !areFriendsReady || !isProfileReady || (mode === "fix" && !areRequestsReady)}
          onClick={handleSubmit}
        >
          {mode === "create"
            ? (isSubmitting ? "게시 중…" : "게시하기")
            : (isSubmitting ? "저장 중…" : "수정하기")}
        </S.ActionButton>
      </S.ActionBar>
    </S.Container>
  );
}
