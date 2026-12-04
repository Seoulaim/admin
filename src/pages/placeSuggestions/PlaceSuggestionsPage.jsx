import { useCallback, useState } from 'react'
import { getPlaceSuggestions, PAGE_SIZE } from '../../api/placeSuggestions.js'
import Button from '../../components/Button.jsx'
import Card from '../../components/Card.jsx'
import Chip from '../../components/Chip.jsx'
import LoadError from '../../components/LoadError.jsx'
import PageHeader from '../../components/PageHeader.jsx'
import Toast from '../../components/Toast.jsx'
import { useFetch } from '../../hooks/useFetch.js'
import { useToast } from '../../hooks/useToast.js'
import { formatShortDate, seoulDateKey } from '../../lib/dates.js'
import { languageName } from '../../lib/languages.js'
import {
  memberLabel,
  SUGGESTION_STATUS,
  SUGGESTION_STATUS_FILTERS,
} from '../../lib/placeSuggestions.js'
import PlaceSuggestionDialog from './PlaceSuggestionDialog.jsx'

// 장소 제보: places members asked us to add, newest first, filtered by
// status on the server a page at a time. A row opens the detail dialog
// (status and admin memo).
function PlaceSuggestionsPage() {
  const [status, setStatus] = useState('all')
  const [page, setPage] = useState(0)
  const [selectedId, setSelectedId] = useState(null)
  const fetcher = useCallback(
    () => getPlaceSuggestions({ status, page }),
    [status, page],
  )
  const { data, error, reload, update } = useFetch(fetcher)
  const { toast, showToast } = useToast()
  const suggestions = data?.items
  const selected = suggestions?.find((s) => s.id === selectedId)
  const pageCount = data
    ? Math.max(1, Math.ceil(data.totalElements / PAGE_SIZE))
    : 1
  const chip = (active) =>
    `h-7 rounded-full px-3 text-xs font-semibold ${active ? 'bg-text text-white' : 'text-muted hover:bg-chip'}`
  const closeDialog = useCallback(() => setSelectedId(null), [])

  return (
    <>
      <PageHeader title="장소 제보" />
      <main className="flex flex-col gap-4 p-4 sm:p-6 lg:p-8">
        <Card className="flex flex-wrap items-center gap-x-4 gap-y-3 p-4">
          <div className="flex items-center gap-1">
            <span className="mr-1 text-xs font-bold text-sub">상태</span>
            {SUGGESTION_STATUS_FILTERS.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => {
                  setStatus(f.id)
                  setPage(0)
                }}
                className={chip(status === f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </Card>

        <Card className="overflow-x-auto">
          {error ? (
            <LoadError onRetry={reload} className="py-20" />
          ) : !suggestions ? (
            <p className="py-20 text-center text-sm text-sub">불러오는 중…</p>
          ) : suggestions.length === 0 ? (
            <p className="py-20 text-center text-sm text-sub">
              {status === 'all'
                ? '아직 들어온 제보가 없어요.'
                : '조건에 맞는 제보가 없어요.'}
            </p>
          ) : (
            <table className="w-full min-w-[760px] text-sm [&_th]:whitespace-nowrap">
              <thead className="border-b border-border bg-panel text-left text-xs text-sub">
                <tr>
                  {[
                    '접수일',
                    '장소 이름',
                    '멤버',
                    '작성자',
                    '언어',
                    '상태',
                  ].map((h) => (
                    <th key={h} className="px-4 py-2.5 font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {suggestions.map((s) => (
                  <tr
                    key={s.id}
                    onClick={() => setSelectedId(s.id)}
                    className="cursor-pointer hover:bg-chip/40"
                  >
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                      {formatShortDate(seoulDateKey(s.createdAt))}
                    </td>
                    <td className="max-w-64 px-4 py-3">
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation()
                          setSelectedId(s.id)
                        }}
                        className="block max-w-full truncate text-left font-bold hover:underline"
                      >
                        {s.name}
                      </button>
                    </td>
                    <td className="max-w-56 truncate px-4 py-3 text-muted">
                      {s.members.length > 0
                        ? s.members.map(memberLabel).join(', ')
                        : '-'}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p>{s.author.nickname ?? '(알 수 없음)'}</p>
                      <p className="text-xs text-sub">
                        {s.author.maskedEmail ?? '탈퇴 회원'}
                      </p>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {languageName(s.language)}
                    </td>
                    <td className="px-4 py-3">
                      <Chip tone={SUGGESTION_STATUS[s.status]?.tone}>
                        {SUGGESTION_STATUS[s.status]?.label ?? s.status}
                      </Chip>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          {suggestions && (
            <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-2 text-xs text-sub tabular-nums">
              <span>
                전체 {data.totalElements}건, {page + 1}/{pageCount}쪽
              </span>
              <span className="flex gap-1">
                <Button
                  size="sm"
                  disabled={page === 0}
                  onClick={() => setPage(page - 1)}
                >
                  이전
                </Button>
                <Button
                  size="sm"
                  disabled={page + 1 >= pageCount}
                  onClick={() => setPage(page + 1)}
                >
                  다음
                </Button>
              </span>
            </div>
          )}
        </Card>
      </main>
      {selected && (
        <PlaceSuggestionDialog
          key={selected.id}
          suggestion={selected}
          onClose={closeDialog}
          onToast={showToast}
          onChange={(next) =>
            update((d) => ({
              ...d,
              items: d.items.map((s) => (s.id === next.id ? next : s)),
            }))
          }
        />
      )}
      <Toast toast={toast} />
    </>
  )
}

export default PlaceSuggestionsPage
