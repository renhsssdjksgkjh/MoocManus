'use client'

import { useMemo } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { cn } from '@/lib/utils'

export type MarkdownContentVariant = 'default' | 'muted' | 'emphasis'

export interface MarkdownContentProps {
  content: string
  className?: string
  /**
   * 展示风格：
   * - default：普通正文（默认）
   * - muted：思考过程/步骤结果，小字浅灰
   * - emphasis：最终总结，加粗突出
   */
  variant?: MarkdownContentVariant
}

/**
 * remark-gfm autolink 对紧跟 CJK 字符的 URL 边界检测不准确，
 * 会将 `https://example.com，后续中文` 整段识别为链接。
 * 在 URL 与相邻 CJK 字符/标点之间插入空格修正边界。
 */
const CJK_RANGES = '\u3000-\u303F\u4E00-\u9FFF\uFF01-\uFF60'
const URL_FOLLOWED_BY_CJK = new RegExp(
  `(https?:\\/\\/[^\\s${CJK_RANGES}]+)([${CJK_RANGES}])`,
  'g',
)

function normalizeAutolinks(text: string): string {
  return text.replace(URL_FOLLOWED_BY_CJK, '$1 $2')
}

const headingClasses: Record<string, string> = {
  h1: 'text-lg font-semibold mt-4 mb-2 first:mt-0 text-gray-900',
  h2: 'text-base font-semibold mt-3 mb-1.5 first:mt-0 text-gray-900',
  h3: 'text-sm font-semibold mt-2.5 mb-1 first:mt-0 text-gray-800',
  h4: 'text-sm font-medium mt-2 mb-1 first:mt-0 text-gray-800',
  h5: 'text-sm font-medium mt-1.5 mb-0.5 first:mt-0 text-gray-700',
  h6: 'text-sm font-medium mt-1 mb-0.5 first:mt-0 text-gray-700',
}

type MarkdownComponents = React.ComponentProps<typeof ReactMarkdown>['components']

/**
 * 按展示风格构建 Markdown 元素映射
 */
function buildComponents(variant: MarkdownContentVariant): MarkdownComponents {
  const isMuted = variant === 'muted'
  const isEmphasis = variant === 'emphasis'

  // 正文文字样式：思考过程小字浅灰，最终总结常规字重大号深灰，默认保持原有样式
  const bodyText = isMuted
    ? 'text-sm text-gray-500'
    : isEmphasis
      ? 'text-base text-gray-800'
      : 'text-sm text-gray-700'
  const headingMuted = isMuted ? 'text-gray-500' : ''
  const strongText = isMuted ? 'font-medium text-gray-600' : 'font-semibold text-gray-900'
  const blockquoteText = isMuted ? 'text-sm text-gray-500' : 'text-sm text-gray-600'
  const linkText = isMuted
    ? 'text-sm text-gray-500 underline underline-offset-2 hover:text-gray-700'
    : isEmphasis
      ? 'text-blue-600 hover:underline'
      : 'text-sm text-blue-600 hover:underline'

  return {
    h1: ({ node, className, ...props }) => (
      <h1 className={cn(headingClasses.h1, headingMuted, className)} {...props} />
    ),
    h2: ({ node, className, ...props }) => (
      <h2 className={cn(headingClasses.h2, headingMuted, className)} {...props} />
    ),
    h3: ({ node, className, ...props }) => (
      <h3 className={cn(headingClasses.h3, headingMuted, className)} {...props} />
    ),
    h4: ({ node, className, ...props }) => (
      <h4 className={cn(headingClasses.h4, headingMuted, className)} {...props} />
    ),
    h5: ({ node, className, ...props }) => (
      <h5 className={cn(headingClasses.h5, headingMuted, className)} {...props} />
    ),
    h6: ({ node, className, ...props }) => (
      <h6 className={cn(headingClasses.h6, headingMuted, className)} {...props} />
    ),
    p: ({ node, className, ...props }) => (
      <p className={cn(bodyText, 'leading-relaxed mb-2 last:mb-0', className)} {...props} />
    ),
    ul: ({ node, className, ...props }) => (
      <ul className={cn(bodyText, 'list-disc pl-5 mb-2 space-y-0.5', className)} {...props} />
    ),
    ol: ({ node, className, ...props }) => (
      <ol className={cn(bodyText, 'list-decimal pl-5 mb-2 space-y-0.5', className)} {...props} />
    ),
    li: ({ node, className, ...props }) => (
      <li className={cn('leading-relaxed', className)} {...props} />
    ),
    strong: ({ node, className, ...props }) => (
      <strong className={cn(strongText, className)} {...props} />
    ),
    code: ({ node, className, children, ...props }) => {
      const text = typeof children === 'string' ? children : ''
      const isBlock = text.includes('\n')
      return (
        <code
          className={cn(
            isBlock
              ? `block p-3 rounded-md bg-gray-100 font-mono overflow-x-auto my-2 ${
                  isMuted ? 'text-sm text-gray-500' : 'text-sm text-gray-800'
                }`
              : `inline px-1.5 py-0.5 rounded bg-gray-100 text-[0.8125em] font-mono ${
                  isMuted ? 'text-gray-500' : 'text-gray-800'
                }`,
            className
          )}
          {...props}
        >
          {children}
        </code>
      )
    },
    pre: ({ node, className, ...props }) => (
      <pre className={cn('my-2 overflow-x-auto', className)} {...props} />
    ),
    blockquote: ({ node, className, ...props }) => (
      <blockquote
        className={cn(
          'border-l-4 border-gray-200 pl-3 py-0.5 my-2 italic',
          blockquoteText,
          className
        )}
        {...props}
      />
    ),
    a: ({ node, className, href, children, ...props }) => {
      // 安全兜底：如果 href 包含 CJK 字符，说明 autolink 仍然误判，降级为纯文本
      if (href && /[\u4E00-\u9FFF\u3000-\u303F\uFF00-\uFFEF]/.test(href)) {
        return <span className={cn(bodyText)}>{children}</span>
      }
      return (
        <a
          className={cn(linkText, className)}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          {...props}
        >
          {children}
        </a>
      )
    },
  }
}

export function MarkdownContent({ content, className, variant = 'default' }: MarkdownContentProps) {
  const normalized = useMemo(() => normalizeAutolinks(content), [content])
  const components = useMemo(() => buildComponents(variant), [variant])

  return (
    <div className={cn('markdown-content break-words', className)}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {normalized}
      </ReactMarkdown>
    </div>
  )
}