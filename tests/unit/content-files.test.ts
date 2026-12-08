import assert from 'node:assert/strict'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'
import yaml from 'yaml'

function readMarkdown(path: string) {
  const raw = readFileSync(path, 'utf8')
  const match = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  assert.ok(match, `${path} must have YAML frontmatter`)
  return { data: yaml.parse(match[1]), body: match[2] }
}

const postPath = 'content/posts/如何用 Claude Code 搭一个会自动整理的知识库.md'

test('keeps canonical posts with stable metadata', () => {
  const files = readdirSync('content/posts').filter(file => /\.mdx?$/.test(file)
    && readMarkdown(`content/posts/${file}`).data.draft !== true)
  assert.deepEqual(files.sort(), ['RexHarness：在本地终端跑一套会自进化的 Super-Agent.md', '我让 AI 把 X 网页做成了桌面应用.md', 'AI 说了半天我没懂，所以我做了个 wait-what.md', '和 AI 一起走过的半年.md', '如何用 Claude Code 搭一个会自动整理的知识库.md', '《活着》读后感.md', '《窄门》读后感.md', '《悉达多》读后感.md', '《沧浪之水》读后感.md', '《一句顶一万句》读后感.md', '《安娜卡列尼娜》读后感.md', '《早晨从中午开始》读后感.md', '看完这期十三邀，我理解了什么叫“一念之差”.md', '这一刻“传统”也许有了新的定义.md', '还能学习是一件幸福的事.md', '爱能跨越时空.md', '像树一样去奉献吧.md', '你是不是也羡慕这样的时刻.md', '我的故事总发生在夏天.md', '第一次看孟京辉，另一种形式的《活着》.md', '【项塔兰】—心灵的找回与救赎.md'].sort())

  const post = readMarkdown(postPath)
  assert.equal(post.data.title, '用 Obsidian 打造你的第二大脑')
  assert.equal(post.data.published, '2026-06-03')
  assert.equal(post.data.updated, '2026-10-28')
  assert.equal(post.data.lang, 'zh')
  assert.equal(post.data.toc, true)
  assert.deepEqual(post.data.tags, ['AI', '工作流', 'Obsidian'])
  assert.match(post.body, /完整搭建提示词/)
  assert.match(post.body, /stone-second-brain\.zip/)
  assert.match(post.body, /原始转录要保留/)
  assert.match(post.body, /vault-graph\.webp/)
})

test('keeps notes and journals empty without inventing content', () => {
  for (const directory of ['content/notes', 'content/journals']) {
    assert.ok(existsSync(`${directory}/.gitkeep`))
    assert.deepEqual(readdirSync(directory).filter(file => /\.mdx?$/.test(file)), [])
  }
})

test('about page contains every approved public contact', () => {
  const about = readMarkdown('content/about/about-zh.md')
  assert.equal(about.data.lang, 'zh')
  assert.match(about.body, /https:\/\/heystone\.site\//)
  assert.match(about.body, /https:\/\/github\.com\/nuts-and-bytes/)
  assert.match(about.body, /mailto:zxy200204@126\.com/)
  assert.match(about.body, /mailto:zhuxinyao99@gmail\.com/)
  assert.match(about.body, /https:\/\/t\.me\/ericlibro/)
  assert.match(about.body, /xiaohongshu\.com\/user\/profile\/zhuxinyao99/)
})
