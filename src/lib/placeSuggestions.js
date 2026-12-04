// 장소 제보 처리 상태 (백엔드 PlaceSuggestionStatus, 소문자).
// 접수 → 확인 → 채택 또는 반려. 상태를 바꿔도 회원에게 알림이나 메일은 가지 않는다.
export const SUGGESTION_STATUS = {
  received: { label: '접수', tone: 'bg-warn-soft text-warn' },
  reviewed: { label: '확인', tone: 'bg-point-soft text-point-strong' },
  accepted: { label: '채택', tone: 'bg-ok-soft text-ok' },
  rejected: { label: '반려', tone: 'bg-chip text-muted' },
}

export const SUGGESTION_STATUS_FILTERS = [
  { id: 'all', label: '전체' },
  ...Object.entries(SUGGESTION_STATUS).map(([id, s]) => ({
    id,
    label: s.label,
  })),
]

// "정국 (BTS)". 삭제된 멤버는 이름이 없다.
export function memberLabel(member) {
  if (!member.name) return '(삭제된 멤버)'
  return member.groupName ? `${member.name} (${member.groupName})` : member.name
}

// 회원이 입력한 위치가 링크면 새 탭으로 연다 (그 밖은 일반 텍스트).
export const isLink = (location) => /^https?:\/\//i.test(location ?? '')
