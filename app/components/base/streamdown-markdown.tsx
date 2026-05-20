'use client'

import type { ComponentPropsWithoutRef, ReactNode } from 'react'
import type { EChartsOption } from 'echarts'
import type { Components } from 'react-markdown'
import { memo, useEffect, useMemo, useState } from 'react'
import ReactECharts from 'echarts-for-react'
import JSON5 from 'json5'
import 'katex/dist/katex.min.css'
import { ErrorBoundary } from 'react-error-boundary'
import SyntaxHighlighter from 'react-syntax-highlighter'
import { atelierHeathLight } from 'react-syntax-highlighter/dist/esm/styles/hljs'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeKatex from 'rehype-katex'

interface StreamdownMarkdownProps {
  content: string
  className?: string
  enableCharts?: boolean
  isStreaming?: boolean
}

interface MarkdownCodeProps extends ComponentPropsWithoutRef<'code'> {
  className?: string
  children?: ReactNode
}

const CHART_LANGUAGE = 'echarts'
const CHART_HEIGHT = 360
const remarkPlugins = [remarkGfm, remarkMath]
const rehypePlugins = [rehypeKatex]

const getCodeContent = (children: ReactNode) => String(children).replace(/\n$/, '')

const parseChartOption = (content: string): EChartsOption | null => {
  try {
    return JSON5.parse(content) as EChartsOption
  }
  catch {
    return null
  }
}

const ChartBlock = memo(({ codeContent, isStreaming }: { codeContent: string, isStreaming: boolean }) => {
  const chartOption = useMemo(() => parseChartOption(codeContent), [codeContent])

  if (!chartOption) {
    if (isStreaming) {
      return <ChartLoading />
    }

    return <CodeBlock language={CHART_LANGUAGE} codeContent={codeContent} invalidChart />
  }

  return (
    <div className="not-prose my-4 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-xs font-medium uppercase tracking-[0.08em] text-gray-500">
        ECharts
      </div>
      <div className="min-w-0 overflow-hidden p-3">
        <ErrorBoundary fallbackRender={() => <ChartFallback message="Failed to render ECharts chart." />}>
          <ReactECharts
            option={chartOption}
            notMerge
            lazyUpdate
            style={{ height: CHART_HEIGHT, width: '100%' }}
            opts={{ renderer: 'canvas' }}
            autoResize
          />
        </ErrorBoundary>
      </div>
    </div>
  )
})

ChartBlock.displayName = 'ChartBlock'

function ChartLoading() {
  return (
    <div className="not-prose my-4 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="border-b border-gray-200 bg-gray-50 px-4 py-2 text-xs font-medium uppercase tracking-[0.08em] text-gray-500">
        ECharts
      </div>
      <div className="flex h-[360px] items-center justify-center gap-3 bg-white text-sm text-gray-500">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-gray-200 border-t-primary-600" />
        <span>Loading chart...</span>
      </div>
    </div>
  )
}

function ChartFallback({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-700">
      {message}
    </div>
  )
}

function CodeBlock({ language, codeContent, invalidChart = false }: { language: string, codeContent: string, invalidChart?: boolean }) {
  return (
    <div className="not-prose my-4 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50 px-4 py-2">
        <span className="text-xs font-medium uppercase tracking-[0.08em] text-gray-500">
          {language}
        </span>
        {invalidChart && (
          <span className="text-xs text-amber-600">
            Invalid ECharts option, rendering raw code.
          </span>
        )}
      </div>
      <SyntaxHighlighter
        customStyle={{ margin: 0, borderRadius: 0, padding: '16px', background: '#fff' }}
        language={language}
        style={atelierHeathLight}
        showLineNumbers
        PreTag="div"
      >
        {codeContent}
      </SyntaxHighlighter>
    </div>
  )
}

function EChartsAwareCode({ className, children, enableCharts, isStreaming, ...props }: MarkdownCodeProps & { enableCharts: boolean, isStreaming: boolean }) {
  const match = /language-(\w+)/.exec(className || '')
  const language = match?.[1]?.toLowerCase()

  if (!language) {
    return (
      <code {...props} className={className}>
        {children}
      </code>
    )
  }

  const codeContent = getCodeContent(children)

  if (enableCharts && language === CHART_LANGUAGE) {
    return <ChartBlock codeContent={codeContent} isStreaming={isStreaming} />
  }

  return <CodeBlock language={language} codeContent={codeContent} />
}

export function StreamdownMarkdown({ content, className = '', enableCharts = false, isStreaming = false }: StreamdownMarkdownProps) {
  const [isMounted, setIsMounted] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  if (!isMounted) {
    return (
      <div className={`markdown-body whitespace-pre-wrap break-words ${className}`}>
        {content}
      </div>
    )
  }

  const markdownComponents: Components = {
    code: props => <EChartsAwareCode {...props} enableCharts={enableCharts} isStreaming={isStreaming} />,
  }

  return (
    <div className={`markdown-body ${className}`}>
      <ReactMarkdown
        remarkPlugins={remarkPlugins}
        rehypePlugins={rehypePlugins}
        components={markdownComponents}
      >
        {content}
      </ReactMarkdown>
    </div>
  )
}

export default StreamdownMarkdown
