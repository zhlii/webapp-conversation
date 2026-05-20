import ReactMarkdown from 'react-markdown'
import type { Components } from 'react-markdown'
import 'katex/dist/katex.min.css'
import RemarkMath from 'remark-math'
import RemarkBreaks from 'remark-breaks'
import RehypeKatex from 'rehype-katex'
import RemarkGfm from 'remark-gfm'
import SyntaxHighlighter from 'react-syntax-highlighter'
import { atelierHeathLight } from 'react-syntax-highlighter/dist/esm/styles/hljs'

const markdownComponents: Components = {
  a({ href, children, ...props }) {
    return (
      <a {...props} href={href} target='_blank' rel='noreferrer'>
        {children}
      </a>
    )
  },
  code({ className, children, ...props }) {
    const match = /language-(\w+)/.exec(className || '')

    return match
      ? (
        <SyntaxHighlighter
          language={match[1]}
          style={atelierHeathLight}
          showLineNumbers
          PreTag='div'
        >
          {String(children).replace(/\n$/, '')}
        </SyntaxHighlighter>
      )
      : (
        <code {...props} className={className}>
          {children}
        </code>
      )
  },
}

export function Markdown(props: { content: string }) {
  return (
    <div className="markdown-body">
      <ReactMarkdown
        remarkPlugins={[RemarkMath, RemarkGfm, RemarkBreaks]}
        rehypePlugins={[RehypeKatex]}
        components={markdownComponents}
      >
        {props.content}
      </ReactMarkdown>
    </div>
  )
}
