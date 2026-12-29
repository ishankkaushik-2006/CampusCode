import { cn } from '@/lib/utils'

type TokenKind = 'comment' | 'string' | 'number' | 'keyword' | 'type' | 'fn' | 'plain'
type Token = { kind: TokenKind; value: string }

const KEYWORDS = new Set([
  'def', 'return', 'for', 'in', 'if', 'else', 'elif', 'while', 'class', 'public', 'private',
  'static', 'new', 'const', 'let', 'var', 'function', 'import', 'from', 'auto', 'using',
  'namespace', 'include', 'not', 'and', 'or', 'of', 'this', 'self', 'void', 'break', 'continue',
  'sizeof', 'undefined', 'static_cast',
])

const TYPES = new Set([
  'int', 'vector', 'List', 'ArrayList', 'Arrays', 'Math', 'Solution', 'Integer', 'string',
  'String', 'bool', 'long', 'std', 'list', 'dict', 'Map', 'HashMap', 'unordered_map', 'number',
  'malloc',
])

const TOKEN_RE =
  /(\/\/.*$|#(?!include).*$)|("(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+|.)/g

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = []
  for (const match of line.matchAll(TOKEN_RE)) {
    const [value, comment, str, num, ident] = match
    if (comment) tokens.push({ kind: 'comment', value })
    else if (str) tokens.push({ kind: 'string', value })
    else if (num) tokens.push({ kind: 'number', value })
    else if (ident) {
      const rest = line.slice((match.index ?? 0) + value.length)
      if (KEYWORDS.has(ident)) tokens.push({ kind: 'keyword', value })
      else if (TYPES.has(ident)) tokens.push({ kind: 'type', value })
      else if (/^\s*\(/.test(rest)) tokens.push({ kind: 'fn', value })
      else tokens.push({ kind: 'plain', value })
    } else tokens.push({ kind: 'plain', value })
  }
  return tokens
}

const KIND_CLASS: Record<TokenKind, string> = {
  comment: 'text-cc-syn-comment italic',
  string: 'text-cc-syn-string',
  number: 'text-cc-syn-number',
  keyword: 'text-cc-syn-keyword',
  type: 'text-cc-syn-type',
  fn: 'text-cc-syn-fn',
  plain: '',
}

export function CodeBlock({
  code,
  caretLine,
  activeLine,
  className,
  label,
}: {
  code: string
  caretLine?: number
  activeLine?: number
  className?: string
  label: string
}) {
  const lines = code.split('\n')
  return (
    <div
      role="group"
      aria-label={label}
      className={cn(
        'overflow-x-auto font-cc-mono text-[13px] leading-[1.7] text-cc-editor-fg',
        className,
      )}
    >
      <div className="min-w-max py-3">
        {lines.map((line, i) => {
          const n = i + 1
          return (
            <div
              key={n}
              className={cn(
                'flex pr-6',
                activeLine === n && 'bg-cc-editor-raised',
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  'w-12 shrink-0 select-none pr-4 text-right text-cc-editor-dim/70',
                  activeLine === n && 'text-cc-editor-fg',
                )}
              >
                {n}
              </span>
              <span className="whitespace-pre">
                {tokenizeLine(line).map((token, j) => (
                  <span key={j} className={KIND_CLASS[token.kind]}>
                    {token.value}
                  </span>
                ))}
                {caretLine === n ? <span aria-hidden="true" className="cc-caret ml-px" /> : null}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
