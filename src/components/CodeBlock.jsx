import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { oneDark } from 'react-syntax-highlighter/dist/esm/styles/prism';

const LANG_MAP = {
  java: 'java',
  javascript: 'javascript',
  js: 'javascript',
  typescript: 'typescript',
  ts: 'typescript',
  python: 'python',
  py: 'python',
  cpp: 'cpp',
  'c++': 'cpp',
  c: 'c',
  csharp: 'csharp',
  'c#': 'csharp',
  cs: 'csharp',
  go: 'go',
  golang: 'go',
  rust: 'rust',
  rs: 'rust',
  sql: 'sql',
  bash: 'bash',
  shell: 'bash',
  sh: 'bash',
  json: 'json',
  html: 'html',
  css: 'css',
  kotlin: 'kotlin',
  swift: 'swift',
  ruby: 'ruby',
  rb: 'ruby',
};

function CopyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <rect x="9" y="9" width="13" height="13" rx="2" />
      <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
      <path d="M20 6L9 17l-5-5" />
    </svg>
  );
}

export default function CodeBlock({ className, children }) {
  const [copied, setCopied] = useState(false);
  const match = /language-(\w+)/.exec(className || '');
  const rawLang = match ? match[1].toLowerCase() : 'text';
  const language = LANG_MAP[rawLang] || rawLang;
  const code = String(children).replace(/\n$/, '');

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  return (
    <div className="code-block">
      <div className="code-block-header">
        <div className="code-block-dots">
          <span /><span /><span />
        </div>
        <span className="code-lang">{rawLang}</span>
        <button
          type="button"
          className={`copy-code-btn ${copied ? 'copied' : ''}`}
          onClick={handleCopy}
          aria-label="Copy code"
        >
          {copied ? <CheckIcon /> : <CopyIcon />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>
      <div className="code-block-body">
        <SyntaxHighlighter
          language={language === 'text' ? 'javascript' : language}
          style={oneDark}
          customStyle={{
            margin: 0,
            padding: '1rem 1.1rem',
            background: 'transparent',
            fontSize: '0.8rem',
            lineHeight: 1.65,
          }}
          codeTagProps={{
            style: { fontFamily: "'JetBrains Mono', ui-monospace, monospace" },
          }}
          PreTag="div"
          showLineNumbers={code.split('\n').length > 3}
          lineNumberStyle={{
            minWidth: '2em',
            paddingRight: '1em',
            color: '#52525b',
            userSelect: 'none',
          }}
        >
          {code}
        </SyntaxHighlighter>
      </div>
    </div>
  );
}
