import { ApiError } from '../lib/apiClient.js'
import {
  placeSuggestionFromApi,
  placeSuggestionPageFromApi,
} from './adapters/placeSuggestion.js'
import { request } from './client.js'

// 장소 제보: 회원이 앱에서 보낸 "이 장소도 넣어 주세요".
// Suggestion: { id, author: { id, nickname, maskedEmail }, members: [{ id,
//   name, nameEn, groupId, groupName }], name, story, location, language,
//   status: 'received' | 'reviewed' | 'accepted' | 'rejected', memo,
//   createdAt }
// - author.maskedEmail: null once withdrawn; nickname null if the profile
//   is gone.
// - members: in the order the member picked; name null if deleted since.
// - location: free text (an address or a map link).
// - memo: admin-only, never shown to the member.
// Changing the status sends nothing to the member.
//
// 백엔드: /api/v1/admin/place-suggestions (domain/place/admin). 단건 조회
// API 는 없다. 형태 변환은 adapters/placeSuggestion.js.

const BASE = '/api/v1/admin/place-suggestions'
export const PAGE_SIZE = 50
export const MEMO_MAX = 2000

const ERROR_CODES = { PLACE_SUGGESTION_NOT_FOUND: 'NOT_FOUND' }

async function call(path, options) {
  try {
    return await request(path, options)
  } catch (error) {
    if (error instanceof ApiError && ERROR_CODES[error.code]) {
      throw new ApiError(ERROR_CODES[error.code], {
        status: error.status,
        details: error.details,
      })
    }
    throw error
  }
}

// Newest first. status: 'all' or one of the statuses; page is 0-based.
// → { items, page, size, totalElements }
export async function getPlaceSuggestions({
  status = 'all',
  page = 0,
  size = PAGE_SIZE,
} = {}) {
  const params = new URLSearchParams()
  if (status && status !== 'all') params.set('status', status)
  params.set('page', String(page))
  params.set('size', String(size))
  return placeSuggestionPageFromApi(await call(`${BASE}?${params}`))
}

// Changes only what is given: { status?, memo? } (memo '' clears it, up to
// MEMO_MAX characters). Resolves with the updated suggestion. Rejects with
// 'NOT_FOUND' or 'COMMON_INVALID_REQUEST' (details: { status | memo }).
export async function updatePlaceSuggestion(id, changes) {
  return placeSuggestionFromApi(
    await call(`${BASE}/${id}`, { method: 'PATCH', body: changes }),
  )
}
