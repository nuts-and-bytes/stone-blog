import { SKIP, visit } from 'unist-util-visit'

const copyIcon = {
  type: 'element',
  tagName: 'svg',
  properties: {
    'className': ['icon-copy'],
    'viewBox': '0 0 24 24',
    'fill': 'currentColor',
    'aria-hidden': 'true',
  },
  children: [
    {
      type: 'element',
      tagName: 'path',
      properties: { d: 'M6.9.8v18h14.5V.8zm12.8 16h-11v-14h11z' },
      children: [],
    },
    {
      type: 'element',
      tagName: 'path',
      properties: { d: 'M4.3 21.2V5.6l-1.7.5v17.1h14.3l.6-2z' },
      children: [],
    },
  ],
}

const checkIcon = {
  type: 'element',
  tagName: 'svg',
  properties: {
    'className': ['icon-check'],
    'viewBox': '0 0 24 24',
    'fill': 'currentColor',
    'aria-hidden': 'true',
  },
  children: [
    {
      type: 'element',
      tagName: 'path',
      properties: { d: 'm23.1 6.4-1.3-1.3L9.4 16.6l-6.3-5.4-1.2 1.2L9.4 20z' },
      children: [],
    },
  ],
}

export function rehypeCodeCopyButton() {
  return (tree) => {
    visit(tree, 'element', (node, index, parent) => {
      if (node.tagName !== 'pre' || node.children?.[0]?.tagName !== 'code' || !parent) {
        return
      }

      if (node._hasCopyButton) {
        return
      }

      node._hasCopyButton = true
      const textOf = n => n.type === 'text' ? n.value : (n.children || []).map(textOf).join('')
      const text = textOf(node).trim()
      const codeNode = node.children?.[0]
      const rawLang = String(
        node.properties?.dataLanguage
        ?? node.properties?.['data-language']
        ?? (Array.isArray(codeNode?.properties?.className)
          ? codeNode.properties.className
              .find(c => typeof c === 'string' && c.startsWith('language-'))
              ?.slice('language-'.length)
          : '')
        ?? '',
      ).trim().toLowerCase()

      const LANG_LABELS = {
        bash: 'BASH',
        sh: 'SHELL',
        shell: 'SHELL',
        zsh: 'ZSH',
        console: 'TERMINAL',
        go: 'GO',
        golang: 'GO',
        ts: 'TS',
        typescript: 'TYPESCRIPT',
        js: 'JS',
        javascript: 'JAVASCRIPT',
        jsx: 'JSX',
        tsx: 'TSX',
        py: 'PYTHON',
        python: 'PYTHON',
        json: 'JSON',
        jsonc: 'JSON',
        yaml: 'YAML',
        yml: 'YAML',
        toml: 'TOML',
        md: 'MARKDOWN',
        markdown: 'MARKDOWN',
        mdx: 'MDX',
        sql: 'SQL',
        html: 'HTML',
        css: 'CSS',
        scss: 'SCSS',
        rust: 'RUST',
        rs: 'RUST',
        swift: 'SWIFT',
        astro: 'ASTRO',
        diff: 'DIFF',
        http: 'HTTP',
        xml: 'XML',
      }
      const SHELL_LANGS = new Set(['bash', 'sh', 'shell', 'zsh', 'console'])

      const prompt = text.startsWith('请用这个目录里的 stone 第二大脑 v2')
      const isShell = !prompt && (
        SHELL_LANGS.has(rawLang)
        || (
          (!rawLang || rawLang === 'text' || rawLang === 'plaintext' || rawLang === 'txt')
          && /python|brain\.py|pip install|^\$\s|^git\s|^pnpm\s|^npm\s|^brew\s|^curl\s/m.test(text)
        )
      )
      const isDiagram = !prompt && !isShell
        && (!rawLang || rawLang === 'text' || rawLang === 'plaintext' || rawLang === 'txt')
        && /[─│┌┐└┘├┤┬┴┼═║╔╗╚╝]/.test(text)

      const label = prompt
        ? '给 AI 的完整提示词'
        : LANG_LABELS[rawLang]
          ?? (isShell ? 'TERMINAL' : isDiagram ? '流程示意' : (rawLang && rawLang !== 'plaintext' && rawLang !== 'text' ? rawLang.toUpperCase() : 'TEXT'))
      const copyLabel = prompt ? '复制提示词' : isShell ? '复制命令' : '复制内容'
      const isPlainText = !prompt && !isShell && !isDiagram && (!rawLang || rawLang === 'plaintext' || rawLang === 'text' || rawLang === 'txt')
      const blockClass = prompt ? 'prompt-block' : isShell ? 'command-block' : isPlainText ? 'text-block' : 'diagram-block'
      const textNode = value => ({ type: 'text', value })
      const toolbar = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['code-toolbar'] },
        children: [{ type: 'element', tagName: 'span', properties: { className: ['code-lang-label'] }, children: [textNode(label)] }],
      }

      parent.children[index] = {
        type: 'element',
        tagName: 'div',
        properties: { className: ['code-block-wrapper', blockClass] },
        children: [
          toolbar,
          {
            type: 'element',
            tagName: 'button',
            properties: {
              'className': ['code-copy-button'],
              'type': 'button',
              'aria-label': copyLabel,
            },
            children: [copyIcon, checkIcon, { type: 'element', tagName: 'span', properties: { 'className': ['copy-label'], 'aria-live': 'polite' }, children: [textNode(copyLabel)] }],
          },
          ...(prompt
            ? [{
                type: 'element',
                tagName: 'details',
                properties: { className: ['prompt-details'] },
                children: [{ type: 'element', tagName: 'summary', properties: {}, children: [textNode('查看完整提示词 · 复制时包含全部内容')] }, node],
              }]
            : [node]),
        ],
      }

      return SKIP
    })
  }
}
