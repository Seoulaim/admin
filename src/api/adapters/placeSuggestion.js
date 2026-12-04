// 백엔드 어드민 장소 제보 DTO (AdminPlaceSuggestionResponse,
// domain/place/admin) → 화면 형태 (api/placeSuggestions.js 참고).
//
// - artists → members: 한국어 이름 우선, 없으면 영어. 삭제된 멤버는 name null.
// - author: 탈퇴 회원은 emailMasked null, 프로필이 없으면 nickname 도 null.
// - adminMemo null → memo ''.

function memberFromApi(raw) {
  return {
    id: raw.id,
    name: raw.nameKo || raw.nameEn || null,
    nameEn: raw.nameEn ?? null,
    groupId: raw.artistGroupId ?? null,
    groupName: raw.artistGroupNameKo || raw.artistGroupNameEn || null,
  }
}

export function placeSuggestionFromApi(raw) {
  return {
    id: raw.id,
    author: {
      id: raw.author?.id ?? null,
      nickname: raw.author?.nickname ?? null,
      maskedEmail: raw.author?.emailMasked ?? null,
    },
    members: (raw.artists ?? []).map(memberFromApi),
    name: raw.name ?? '',
    story: raw.story ?? '',
    location: raw.location ?? '',
    language: raw.language ?? 'en',
    status: raw.status,
    memo: raw.adminMemo ?? '',
    createdAt: raw.createdAt,
  }
}

export function placeSuggestionPageFromApi(raw) {
  return {
    items: (raw?.items ?? []).map(placeSuggestionFromApi),
    page: Number(raw?.page ?? 0),
    size: Number(raw?.size ?? 0),
    totalElements: Number(raw?.totalElements ?? 0),
  }
}
