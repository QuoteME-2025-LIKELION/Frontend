import { useId } from "react";

import Input from "@/components/Input/Input";
import { codePointInputProps, countCodePoints } from "@/utils/codePoint";

import * as S from "../CreateGroup.styles";

interface CreateGroupStepFieldsProps {
  step: number;
  groupName: string;
  motto: string;
  isSubmitted: boolean;
  isCheckingGroupName: boolean;
  groupNameError: string;
  onCheckGroupName: () => void;
  onChangeGroupName: (value: string) => void;
  onChangeMotto: (value: string) => void;
  onMoveStep: (step: number) => void;
}

/**
 * 그룹명과 그룹 메시지를 입력하는 1, 2단계 화면을 렌더링
 */
export default function CreateGroupStepFields({
  step,
  groupName,
  motto,
  isSubmitted,
  isCheckingGroupName,
  groupNameError,
  onCheckGroupName,
  onChangeGroupName,
  onChangeMotto,
  onMoveStep,
}: CreateGroupStepFieldsProps) {
  const fieldId = useId();
  const titleId = `${fieldId}-title`;
  const helpId = `${fieldId}-help`;
  const metaId = `${fieldId}-meta`;
  const isGroupNameInvalid =
    Boolean(groupNameError) || (isSubmitted && groupName.trim().length === 0);

  if (step === 3) {
    return null;
  }

  return (
    <S.NavyBox>
      <S.InputContainer>
        {step === 1 && (
          <>
            <S.StepTitleContainer>
              <S.MTitle id={titleId}>
                그룹 이름을 <br />
                설정해 주세요.
              </S.MTitle>
              <S.STitle id={helpId}>
                그룹 이름은 한 번 정하면 바꿀 수 없어요.
              </S.STitle>
            </S.StepTitleContainer>
            <S.InputBox>
              <Input
                aria-labelledby={titleId}
                aria-describedby={`${helpId} ${metaId}`}
                aria-invalid={isGroupNameInvalid}
                placeholder="그룹 이름을 입력해 주세요"
                required={true}
                disabled={isCheckingGroupName}
                value={groupName}
                {...codePointInputProps(onChangeGroupName, 10)}
              />
              {isGroupNameInvalid ? (
                <S.ErrorMsg id={metaId} role="alert">
                  {groupNameError || "그룹명을 입력해주세요."}
                </S.ErrorMsg>
              ) : (
                <div id={metaId}>{countCodePoints(groupName)}자/10자</div>
              )}
            </S.InputBox>
          </>
        )}
        {step === 2 && (
          <>
            <S.StepTitleContainer>
              <S.MTitle id={titleId}>
                그룹 메시지를 <br />
                설정해 주세요.
              </S.MTitle>
              <S.STitle id={helpId}>
                그룹 메시지는 누구나 언제든 수정할 수 있어요.
              </S.STitle>
            </S.StepTitleContainer>
            <S.InputBox>
              <Input
                aria-labelledby={titleId}
                aria-describedby={`${helpId} ${metaId}`}
                placeholder="그룹 메시지를 자유롭게 적어주세요"
                value={motto}
                {...codePointInputProps(onChangeMotto, 20)}
              />
              <div id={metaId}>{countCodePoints(motto)}자/20자</div>
            </S.InputBox>
          </>
        )}
      </S.InputContainer>
      {step === 1 && (
        <S.BottomActionBar>
          <S.ActionButton
            type="button"
            disabled={groupName.trim().length === 0 || isCheckingGroupName}
            aria-busy={isCheckingGroupName}
            onClick={onCheckGroupName}
          >
            {isCheckingGroupName ? "확인 중" : "다음으로"}
          </S.ActionButton>
        </S.BottomActionBar>
      )}
      {step === 2 && (
        <S.BottomActionBar>
          <S.ActionButton type="button" onClick={() => onMoveStep(1)}>
            뒤로가기
          </S.ActionButton>
          <S.ActionButton type="button" onClick={() => onMoveStep(3)}>
            {motto.trim().length === 0 ? "건너뛰기" : "다음으로"}
          </S.ActionButton>
        </S.BottomActionBar>
      )}
    </S.NavyBox>
  );
}
