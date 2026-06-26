/**
 * 从 PDF 提取文本生成 50 页结构化练习题 JSON
 * 运行: node scripts/generate-worksheets.mjs
 */
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.join(__dirname, '..')
const textPath = path.join(root, '.pdf-extract/all-text.txt')
const embedSrc = path.join(root, '.pdf-extract/embedded-images')
const embedDst = path.join(root, 'src/static/worksheets/embeds')
const outPath = path.join(root, 'src/data/worksheets.generated.json')

fs.mkdirSync(embedDst, { recursive: true })

/** 复制嵌入图到 static，返回 web 路径 */
function copyEmbeds(pageNum) {
  const prefix = `page-${String(pageNum).padStart(2, '0')}-img-`
  const files = fs.readdirSync(embedSrc).filter((f) => f.startsWith(prefix))
  return files.map((f, i) => {
    const dstName = `p${pageNum}-img${i + 1}.jpeg`
    fs.copyFileSync(path.join(embedSrc, f), path.join(embedDst, dstName))
    return `/static/worksheets/embeds/${dstName}`
  })
}

function parsePages(raw) {
  const parts = raw.split(/={10,}\s*\n第 (\d+) 页\s*\n={10,}/)
  const pages = []
  for (let i = 1; i < parts.length; i += 2) {
    pages.push({ num: Number(parts[i]), body: parts[i + 1].trim() })
  }
  return pages
}

function mergeLinesToExpr(lines) {
  const parts = []
  let i = 0
  while (i < lines.length) {
    const line = lines[i]

    if (/^\d+$/.test(line) && i + 1 < lines.length) {
      const next = lines[i + 1]
      if (/^\d+$/.test(next)) {
        parts.push(`${line}/${next}`)
        i += 2
        continue
      }
      const dm = next.match(/^(\d+)\s*([+\-−×÷＝=]?.*)$/)
      if (dm) {
        parts.push(`${line}/${dm[1]}`)
        const rest = dm[2].replace(/[＝=]\s*$/, '').replace(/−/g, '-').trim()
        if (rest) parts.push(rest)
        i += 2
        continue
      }
    }

    const opSuffix = line.match(/^(\d+[）)]?)\s*([+\-−×÷])\s*$/)
    if (opSuffix) {
      parts.push(opSuffix[1])
      parts.push(opSuffix[2].replace('−', '-'))
      i += 1
      continue
    }

    parts.push(line.replace(/−/g, '-').replace(/[＝=]\s*$/, '').trim())
    i += 1
  }
  return parts.join(' ').replace(/\s+/g, ' ').trim()
}

function splitByEquals(lines) {
  const problems = []
  let buf = []
  for (const line of lines) {
    if (line === '＝' || line === '=') {
      if (buf.length) problems.push(buf)
      buf = []
      continue
    }
    if (/[＝=]$/.test(line)) {
      buf.push(line.replace(/[＝=]\s*$/, '').trim())
      if (buf.length) problems.push(buf)
      buf = []
      continue
    }
    buf.push(line)
  }
  if (buf.length) problems.push(buf)
  return problems
}

function exprToCalcItem(expr, id) {
  const cleaned = expr.replace(/=$/, '').trim()
  const m = cleaned.match(/^(.+?)\s*([+\-])\s*(.+)$/)
  if (m) {
    return { id, left: m[1].trim(), operator: m[2], right: m[3].trim() }
  }
  return { id, left: cleaned, operator: '', right: '' }
}

function parseCalcSection(text, pageId) {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !/^[一二三四五六七八九十]+[.．]/.test(l))

  return splitByEquals(lines).map((group, idx) =>
    exprToCalcItem(mergeLinesToExpr(group), `p${pageId}-c${idx + 1}`),
  )
}

function splitSection(body, marker) {
  const re = new RegExp(`${marker}[\\s\\S]*?(?=\\n[一二三四五六七八九十]+[.．]|$)`)
  const m = body.match(re)
  return m ? m[0].replace(new RegExp(`^${marker}`), '').trim() : ''
}

function parseSectionTitle(line) {
  const m = line.match(/^([一二三四五六七八九十]+)[.．]\s*(.+)$/)
  if (!m) return null
  const hintMatch = m[2].match(/^(.+?)（(.+)）$/)
  if (hintMatch) return { number: `${m[1]}.`, label: hintMatch[1], hint: `（${hintMatch[2]}）` }
  return { number: `${m[1]}.`, label: m[2] }
}

function isExprComplete(parts) {
  if (parts.length < 3) return false
  const merged = mergeLinesToExpr(parts)
  return /(\d+\/\d+|\d+\.\d+|[）)])\s*$/.test(merged) && !/[+\-−×÷]\s*$/.test(merged)
}

function parseExpressionSection(text, pageId) {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !/^[一二三四五六七八九十]+[.．]/.test(l))

  const groups = []
  let current = []
  for (let i = 0; i < lines.length; i++) {
    current.push(lines[i])
    if (isExprComplete(current) && isNewExpressionStart(lines, i)) {
      groups.push(current)
      current = []
    }
  }
  if (current.length) groups.push(current)

  if (groups.length !== 3 && lines.length >= 6) {
    groups.length = 0
    const chunkSize = Math.ceil(lines.length / 3)
    for (let i = 0; i < lines.length; i += chunkSize) {
      groups.push(lines.slice(i, i + chunkSize))
    }
  }

  return groups.map((g, idx) => ({
    id: `p${pageId}-e${idx + 1}`,
    display: mergeLinesToExpr(g),
    parts: mergeLinesToExpr(g).split(/\s+/),
  }))
}

function parseEquationSection(text, pageId) {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !/^[一二三四五六七八九十]+[.．]/.test(l))

  const eqs = []
  let i = 0
  while (i < lines.length) {
    if (!/^x\b|^[\d.]+x/i.test(lines[i])) {
      i += 1
      continue
    }

    const buf = []
    while (i < lines.length) {
      const line = lines[i]
      if (/[＝=]/.test(line)) {
        const eqIdx = line.search(/[＝=]/)
        let before = line.slice(0, eqIdx).trim()
        const after = line.slice(eqIdx + 1).trim()

        if (/^(\d+)\s*x/i.test(before) && buf.length && /^\d+$/.test(buf[buf.length - 1])) {
          const den = before.match(/^(\d+)/)[1]
          const num = buf.pop()
          buf.push(`${num}/${den} x`)
        } else if (before) {
          buf.push(before)
        }

        const lhs = mergeLinesToExpr(buf)
        const rhsLines = after ? [after] : []
        i += 1
        while (i < lines.length && !/^x\b|^[\d.]+x/i.test(lines[i])) {
          rhsLines.push(lines[i])
          i += 1
        }
        const rhs = mergeLinesToExpr(rhsLines)
        eqs.push(`${lhs}＝${rhs}`)
        break
      }

      buf.push(line)
      i += 1
    }
  }

  return eqs.map((display, idx) => ({
    id: `p${pageId}-x${idx + 1}`,
    display,
  }))
}

function mergeFractionsInProse(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)
  const parts = []
  let i = 0
  while (i < lines.length) {
    if (/^\d+$/.test(lines[i]) && i + 1 < lines.length) {
      const dm = lines[i + 1].match(/^(\d{1,2})(.*)$/)
      if (dm) {
        parts.push(`${lines[i]}/${dm[1]}${dm[2]}`)
        i += 2
        continue
      }
    }
    parts.push(lines[i])
    i += 1
  }
  return parts.join('')
}

function needsFigure(text) {
  return /如下图|如下图所示|如图所示|如图[①②③④]?|见图|左图|右图|上图|下图|统计图|折线统计图|平面展开图|从不同方向|拼成的图形|下面的.*图|上面的.*图|根据下面|图中的|从正面|从上面|看到的图/.test(
    text,
  )
}

/** 将 PDF 嵌入图分配给第四大题与需要配图的应用题 */
function allocateImages(body, images) {
  if (!images.length) return { sec4Images: [], wpImages: {} }

  const sec4Title = body.match(/四[.．][^\n]+/)?.[0] || ''
  const sec5 = splitSection(body, '五[.．][^\n]*') || ''
  const problems = parseWordProblems(sec5, 0)
  const wpNeedingFig = problems.filter((p) => needsFigure(p.text))

  let sec4Count = 0
  if (sec4Title) {
    sec4Count = wpNeedingFig.length === 0 ? images.length : Math.max(1, images.length - wpNeedingFig.length)
  }

  const sec4Images = sec4Title ? images.slice(0, sec4Count) : []
  const remain = images.slice(sec4Count)
  const wpImages = {}
  wpNeedingFig.forEach((p, i) => {
    wpImages[p.index] = remain[i] || remain[remain.length - 1]
  })

  return { sec4Images, wpImages }
}

function isNewExpressionStart(lines, idx) {
  const next = lines[idx + 1]
  if (!next) return false
  // 整数开头的表达式，如 "5 −"
  if (/^\d+\s*[+\-−]/.test(next)) return true
  if (!/^\d+$/.test(next)) return false
  const after = lines[idx + 2]
  if (!after) return false
  // 当前已形成一个完整项（分数或括号），且下一项以分数开头
  const currentMerged = mergeLinesToExpr(lines.slice(0, idx + 1))
  if (!/(\d+\/\d+|[）)])\s*$/.test(currentMerged)) return false
  if (/^\d+\s*[+\-−]/.test(after)) return true
  if (/^\d+$/.test(after)) return false
  return true
}
function parseWordProblems(text, pageId) {
  const problems = []
  const normalized = mergeFractionsInProse(text.trim())
  const parts = normalized.split(/(?<=[？?。.!])\s*(?=[1-9]\d*[.．])/).filter((p) => p.trim())
  for (const part of parts) {
    const m = part.match(/^(\d+)[.．]\s*([\s\S]+)/)
    if (!m) continue
    const index = Number(m[1])
    let content = m[2].trim()
    let tag
    const tagMatch = content.match(/^\[(思维题|易错题)\]/)
    if (tagMatch) {
      tag = tagMatch[1]
      content = content.replace(tagMatch[0], '')
    }
    problems.push({
      index,
      tag,
      text: content,
      workAreaId: `p${pageId}-w${index}`,
    })
  }
  return problems
}

function sectionNeedsImage(header, content) {
  return (
    /看图|图形|操作|如图|画出|观察|拼|立体|长方体|正方体|圆柱|统计|填图|位置|方向/.test(header) ||
    needsFigure(content)
  )
}

function parsePreviewPage(pageNum, body, images) {
  const blocks = []
  let imgIdx = 0
  const takeImage = (header, content) => {
    if (!sectionNeedsImage(header, content)) return undefined
    const src = images[imgIdx]
    if (src) imgIdx += 1
    return src
  }

  const lines = body.split('\n')
  let title = `五升六暑假作业（预习版）`
  const titleLine = lines.find((l) => l.includes('预习版') || l.includes('每日一练'))
  if (titleLine) title = titleLine.trim()

  blocks.push({ type: 'title', text: title, highlight: '暑假作业' })
  blocks.push({
    type: 'meta',
    fields: [
      { id: `p${pageNum}-name`, label: '姓名' },
      { id: `p${pageNum}-class`, label: '班级' },
      { id: `p${pageNum}-studentNo`, label: '学号' },
    ],
  })

  // split by section headers 一. 二. or （xxx）
  const sectionRe = /([一二三四五六七八九十]+[.．][^\n]+)/g
  const sections = []
  let lastIdx = 0
  let match
  const fullText = body.replace(/^[\s\S]*?学号：\s*\n/, '')
  while ((match = sectionRe.exec(fullText)) !== null) {
    if (sections.length) sections[sections.length - 1].content = fullText.slice(lastIdx, match.index).trim()
    sections.push({ header: match[1], start: match.index })
    lastIdx = match.index + match[1].length
  }
  if (sections.length) sections[sections.length - 1].content = fullText.slice(lastIdx).trim()

  if (sections.length === 0) {
    const para = fullText.replace(/\n+/g, '\n').trim()
    const block = {
      type: 'rich-section',
      title: '练习',
      paragraphs: [para],
      workAreaId: `p${pageNum}-work`,
    }
    const img = needsFigure(para) ? images[0] : undefined
    if (img) block.image = img
    blocks.push(block)
    return blocks
  }

  sections.forEach((sec, si) => {
    const st = parseSectionTitle(sec.header.replace(/[.．]\s*/, '.'))
    if (st) blocks.push({ type: 'section-title', ...st })

    const content = sec.content
    const img = takeImage(sec.header, content)
    const withImg = (block) => (img ? { ...block, image: img } : block)

    if (/直接写出|口算|填一填|填空|脱式|解方程|列式|计算|解决问题|看图|选一选|算一算/.test(sec.header)) {
      if (/直接写出|口算/.test(sec.header) && content.includes('＝')) {
        blocks.push({ type: 'calc-grid', items: parseCalcSection(content, pageNum) })
      } else if (/脱式/.test(sec.header)) {
        blocks.push({ type: 'expression-row', items: parseExpressionSection(content, pageNum) })
      } else if (/解方程/.test(sec.header)) {
        blocks.push({ type: 'equation-row', items: parseEquationSection(content, pageNum) })
      } else {
        blocks.push(
          withImg({
            type: 'rich-section',
            title: sec.header,
            paragraphs: content.split(/\n(?=\d+[.．(（])/).filter(Boolean),
            workAreaId: `p${pageNum}-s${si + 1}`,
          }),
        )
      }
    } else {
      blocks.push(
        withImg({
          type: 'rich-section',
          title: sec.header,
          paragraphs: content.split(/\n+/).filter((l) => l.trim()),
          workAreaId: `p${pageNum}-s${si + 1}`,
        }),
      )
    }
  })

  return blocks
}

function parseDailyPage(pageNum, body, images) {
  const blocks = []
  const dailyMatch = body.match(/五升六暑假衔接每日一练[（(](\d+)[)）]/)
  const id = dailyMatch ? Number(dailyMatch[1]) : pageNum

  blocks.push({ type: 'title', text: `五升六暑假衔接每日一练（${id}）`, highlight: '暑假衔接' })
  blocks.push({
    type: 'meta',
    fields: [
      { id: `p${pageNum}-name`, label: '姓名' },
      { id: `p${pageNum}-class`, label: '班级' },
      { id: `p${pageNum}-studentNo`, label: '学号' },
    ],
  })

  const sec1 = splitSection(body, '一[.．][^\n]*')
  const sec2 = splitSection(body, '二[.．][^\n]*')
  const sec3 = splitSection(body, '三[.．][^\n]*')
  const sec4Title = body.match(/四[.．][^\n]+/)?.[0]
  const sec4 = splitSection(body, '四[.．][^\n]*')
  const sec5 = splitSection(body, '五[.．][^\n]*')
  const { sec4Images, wpImages } = allocateImages(body, images)

  if (sec1) {
    const st = body.match(/一[.．][^\n]+/)?.[0]
    if (st) {
      const parsed = parseSectionTitle(st)
      if (parsed) blocks.push({ type: 'section-title', ...parsed })
    }
    blocks.push({ type: 'calc-grid', items: parseCalcSection(sec1, pageNum) })
  }

  if (sec2) {
    const st = body.match(/二[.．][^\n]+/)?.[0]
    if (st) {
      const parsed = parseSectionTitle(st)
      if (parsed) blocks.push({ type: 'section-title', ...parsed })
    }
    blocks.push({ type: 'expression-row', items: parseExpressionSection(sec2, pageNum) })
  }

  if (sec3) {
    const st = body.match(/三[.．][^\n]+/)?.[0]
    if (st) {
      const parsed = parseSectionTitle(st)
      if (parsed) blocks.push({ type: 'section-title', ...parsed })
    }
    blocks.push({ type: 'equation-row', items: parseEquationSection(sec3, pageNum) })
  }

  if (sec4Title || sec4) {
    const title = sec4Title ? sec4Title.replace(/^四[.．]\s*/, '') : '作图题'
    blocks.push({ type: 'section-title', number: '四.', label: title.split('（')[0] })

    const taskTitle = (sec4 || title).replace(/\n+/g, ' ').trim()
    const workKind = /画出|作图|旋转/.test(taskTitle)
      ? 'draw'
      : /表面积|体积|图形/.test(taskTitle)
        ? 'geo'
        : 's4'
    blocks.push({
      type: 'task-work',
      title: taskTitle,
      workAreaId: `p${pageNum}-${workKind}`,
      images: sec4Images,
      image: sec4Images[0],
    })
  }

  if (sec5) {
    blocks.push({ type: 'section-title', number: '五.', label: '解决问题。' })
    const problems = parseWordProblems(sec5, pageNum)
    for (const p of problems) {
      const block = {
        type: 'word-problem',
        index: p.index,
        tag: p.tag,
        text: p.text,
        workAreaId: p.workAreaId,
      }
      if (wpImages[p.index]) block.image = wpImages[p.index]
      blocks.push(block)
    }
  }

  return blocks
}

function collectFieldIds(blocks) {
  const ids = []
  for (const b of blocks) {
    if (b.type === 'meta') b.fields.forEach((f) => ids.push(f.id))
    if (b.type === 'calc-grid') b.items.forEach((i) => ids.push(i.id))
    if (b.type === 'expression-row') b.items.forEach((i) => ids.push(i.id))
    if (b.type === 'equation-row') b.items.forEach((i) => ids.push(i.id))
    if (b.type === 'word-problem') ids.push(b.workAreaId)
    if (b.type === 'task-work' || b.type === 'rich-section') ids.push(b.workAreaId)
    if (b.type === 'drawing-grid') ids.push('draw1')
  }
  return ids
}

function buildWorksheet(pageNum, body) {
  const images = copyEmbeds(pageNum)
  const isPreview = body.includes('预习版') || pageNum >= 31
  const blocks = isPreview ? parsePreviewPage(pageNum, body, images) : parseDailyPage(pageNum, body, images)

  const dailyMatch = body.match(/五升六暑假衔接每日一练[（(](\d+)[)）]/)
  const title = dailyMatch
    ? `五升六暑假衔接每日一练（${dailyMatch[1]}）`
    : body.match(/五升六暑假作业[（(]预习版[)）]/)?.[0] || `五升六暑假作业 第${pageNum}页`

  return {
    id: pageNum,
    title,
    subtitle: '姓名 / 班级 / 学号',
    edition: pageNum >= 26 || body.includes('2026') ? '2026 五升六© 人教版' : '26 春五升六© 人教版',
    pageLabel: `第 ${pageNum} 页 共 50 页`,
    blocks,
    answerFieldIds: collectFieldIds(blocks),
  }
}

function auditWorksheets(worksheets) {
  const wpWrongImg = []
  const wpMissingImg = []
  for (const [page, sheet] of Object.entries(worksheets)) {
    for (const b of sheet.blocks) {
      if (b.type === 'word-problem') {
        if (b.image && !needsFigure(b.text)) {
          wpWrongImg.push(`p${page}#${b.index}`)
        }
        if (!b.image && needsFigure(b.text)) {
          wpMissingImg.push(`p${page}#${b.index}`)
        }
      }
    }
  }
  if (wpWrongImg.length) console.warn('应用题误配图:', wpWrongImg.join(', '))
  if (wpMissingImg.length) console.warn('应用题缺配图:', wpMissingImg.join(', '))
  if (!wpWrongImg.length && !wpMissingImg.length) console.log('配图检查通过：50 页应用题图片分配正常')
}

const raw = fs.readFileSync(textPath, 'utf8')
const pages = parsePages(raw)
const worksheets = {}

for (const { num, body } of pages) {
  worksheets[num] = buildWorksheet(num, body)
  console.log(`page ${num}: ${worksheets[num].blocks.length} blocks, ${worksheets[num].answerFieldIds.length} fields`)
}

fs.writeFileSync(outPath, JSON.stringify(worksheets, null, 2), 'utf8')
auditWorksheets(worksheets)
console.log(`\nWrote ${Object.keys(worksheets).length} pages -> ${outPath}`)
