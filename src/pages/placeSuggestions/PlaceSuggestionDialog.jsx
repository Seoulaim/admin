import { Link } from 'react-router'
import { useState } from 'react'
import { MEMO_MAX, updatePlaceSuggestion } from '../../api/placeSuggestions.js'
import Button from '../../components/Button.jsx'
import Dialog from '../../components/Dialog.jsx'
import { inputClass } from '../../components/form/inputClass.js'
import { formatDateTime } from '../../lib/dates.js'
import { errorText } from '../../lib/errorText.js'
import { languageName } from '../../lib/languages.js'
import {
  isLink,
  memberLabel,
  SUGGESTION_STATUS,
} from '../../lib/placeSuggestions.js'

// One suggestion: what the member wrote (shown as plain text), its status
// and an admin-only memo. Saving sends only what changed.
function PlaceSuggestionDialog({ suggestion, onClose, onChange, onToast }) {
  const [status, setStatus] = useState(suggestion.status)
  const [memo, setMemo] = useState(suggestion.memo)
  const [saving, setSaving] = useState(false)
  const changes = {
    ...(status !== suggestion.status && { status }),
    ...(memo.trim() !== suggestion.memo && { memo: memo.trim() }),
  }
  const dirty = Object.keys(changes).length > 0

  async function save() {
    setSaving(true)
    try {
      const updated = await updatePlaceSuggestion(suggestion.id, changes)
      onChange(updated)
      setStatus(updated.status)
      setMemo(updated.memo)
      onToast('저장했어요.')
    } catch (error) {
      onToast(`저장하지 못했어요 (${errorText(error)}). 다시 시도해 주세요.`)
    } finally {
      setSaving(false)
    }
  }

  const { author } = suggestion

  return (
    <Dialog
      open
      title={suggestion.name}
      onClose={onClose}
      className="max-w-2xl"
      footer={
        <>
          <Button onClick={onClose}>닫기</Button>
          <Button variant="primary" onClick={save} disabled={!dirty || saving}>
            {saving ? '저장 중…' : '저장'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-sm">
          <dt className="text-sub">멤버</dt>
          <dd>
            {suggestion.members.length > 0
              ? suggestion.members.map(memberLabel).join(', ')
              : '-'}
          </dd>
          <dt className="text-sub">위치</dt>
          <dd className="break-all">
            {!suggestion.location ? (
              '-'
            ) : isLink(suggestion.location) ? (
              <a
                href={suggestion.location}
                target="_blank"
                rel="noopener noreferrer"
                className="text-point-strong underline underline-offset-2"
              >
                {suggestion.location}
              </a>
            ) : (
              suggestion.location
            )}
          </dd>
          <dt className="text-sub">작성자</dt>
          <dd>
            {author.id ? (
              <Link
                to={`/members/${author.id}`}
                className="font-semibold text-point-strong underline underline-offset-2"
              >
                {author.nickname ?? '(알 수 없음)'}
              </Link>
            ) : (
              (author.nickname ?? '(알 수 없음)')
            )}{' '}
            <span className="text-xs text-sub">
              {author.maskedEmail ?? '탈퇴 회원'}
            </span>
          </dd>
          <dt className="text-sub">언어</dt>
          <dd>{languageName(suggestion.language)}</dd>
          <dt className="text-sub">접수일</dt>
          <dd className="tabular-nums">
            {formatDateTime(suggestion.createdAt)}
          </dd>
        </dl>

        <div className="flex flex-col gap-1.5">
          <h3 className="text-sm font-bold">사연</h3>
          <p className="rounded-xl bg-panel p-4 text-sm leading-relaxed break-words whitespace-pre-line">
            {suggestion.story || '(내용 없음)'}
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="text-sm font-bold">상태</h3>
          <div role="radiogroup" aria-label="상태" className="flex gap-1.5">
            {Object.entries(SUGGESTION_STATUS).map(([id, s]) => (
              <button
                key={id}
                type="button"
                role="radio"
                aria-checked={status === id}
                onClick={() => setStatus(id)}
                className={`h-9 rounded-full border px-4 text-sm font-semibold ${status === id ? 'border-point bg-point-soft text-point-strong' : 'border-border text-muted hover:bg-chip'}`}
              >
                {s.label}
              </button>
            ))}
          </div>
          <p className="text-xs text-sub">
            상태를 바꿔도 회원에게 알림이나 메일은 가지 않아요.
          </p>
        </div>

        <div className="flex flex-col gap-1.5">
          <h3 className="text-sm font-bold">
            운영 메모{' '}
            <span className="text-xs font-normal text-sub">
              회원에게 보이지 않아요
            </span>
          </h3>
          <textarea
            aria-label="운영 메모"
            value={memo}
            onChange={(event) => setMemo(event.target.value)}
            rows={4}
            maxLength={MEMO_MAX}
            className={`${inputClass} resize-y py-2`}
          />
          <span className="self-end text-xs text-sub tabular-nums">
            {memo.length}/{MEMO_MAX}
          </span>
        </div>
      </div>
    </Dialog>
  )
}

export default PlaceSuggestionDialog
