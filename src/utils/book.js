// 家谱打印文档生成：把 preview/gen_pdf.py 的排版逻辑移植到浏览器端。
// 输入当前打开的家谱数据（meta / baseInfo / about / allPeople），
// 输出一份完整的独立 HTML，供 iframe srcdoc 预览，并由浏览器打印成 PDF。

const CN_DIGITS = '零一二三四五六七八九'
const BIG_DIGITS = '零壹贰叁肆伍陆柒捌玖'
const TZ_OFFSET_MS = 8 * 3600 * 1000

const CHART_W = 600
const CHART_H = 800
const PW = 40
const PH = 74
const TOP = 22
const ROW_STEP = 132
const W = 16

const CARD_BASE = 170
const CARD_LINE_H = 34
const BUDGET = 980

const PAGE_W = 794
const PAGE_H = 1123
const PAGE_SIZE = 'A4 portrait'

const BASE_CSS = `
*{box-sizing:border-box;margin:0;padding:0;}
html,body{background:#cdc5b4;font-family:'Songti SC','STSong','SimSun','Noto Serif CJK SC',serif;color:#241f19;}
.page{position:relative;width:794px;height:1123px;margin:0 auto 24px;background:#f3ead4;
  background-image:repeating-linear-gradient(0deg,rgba(120,95,60,.03) 0,rgba(120,95,60,.03) 1px,transparent 1px,transparent 4px);
  border:2px solid #4a3f30;overflow:hidden;page-break-after:always;break-after:page;}
.page::before{content:"";position:absolute;inset:11px;border:1px solid #a08c6c;pointer-events:none;}
.page:last-child{page-break-after:auto;break-after:auto;}

/* 封面 */
.cover .cframe{position:absolute;inset:40px;border:3px double #8a2b22;pointer-events:none;}
.cover .booktitle{position:absolute;top:150px;right:250px;writing-mode:vertical-rl;text-orientation:upright;
  font-size:88px;letter-spacing:16px;line-height:1;color:#1a1510;}
.cover .subtitle{position:absolute;top:190px;right:196px;writing-mode:vertical-rl;text-orientation:upright;
  font-size:30px;letter-spacing:10px;color:#6b5a42;}
.cover .seal{position:absolute;top:170px;right:120px;writing-mode:vertical-rl;text-orientation:upright;
  width:52px;padding:14px 0;text-align:center;font-size:30px;letter-spacing:4px;color:#f3ead4;background:#9b2b22;border:3px solid #9b2b22;border-radius:4px;}
.cover .edition{position:absolute;bottom:150px;right:330px;writing-mode:vertical-rl;text-orientation:upright;
  font-size:22px;letter-spacing:6px;color:#5a4b38;}
.cover .line{position:absolute;bottom:120px;left:0;right:0;text-align:center;font-size:18px;letter-spacing:4px;color:#7a6a52;}

/* 通用页眉页脚 */
.ph{position:absolute;top:36px;left:48px;font-size:18px;letter-spacing:4px;color:#7a1f1a;writing-mode:vertical-rl;text-orientation:upright;height:230px;}
.family .ph{top:56px;left:26px;font-size:15px;letter-spacing:3px;height:150px;opacity:.75;}
.pfoot{position:absolute;bottom:30px;left:0;right:0;text-align:center;font-size:14px;letter-spacing:3px;color:#8a7355;}

/* 简介 */
.intro{padding:0;}
.intro .inner{position:absolute;inset:56px 62px;}
.intro h1{font-size:38px;letter-spacing:10px;text-align:center;color:#1a1510;margin:10px 0 26px;font-weight:normal;}
.intro .sec{margin:0 0 20px;}
.intro .sec h2{font-size:22px;letter-spacing:4px;color:#7a1f1a;border-bottom:1px solid #b9a98a;padding-bottom:6px;margin-bottom:10px;font-weight:normal;}
.intro .sec p{font-size:18px;line-height:2.0;letter-spacing:1px;text-align:justify;}
.intro .zb{display:grid;grid-template-columns:repeat(10,1fr);gap:6px;font-size:19px;text-align:center;}
.intro .zb span{padding:6px 0;border:1px solid #c9b89a;background:rgba(255,255,255,.25);}
.intro .meta-tbl{width:100%;font-size:18px;line-height:2.0;}
.intro .meta-tbl td{padding:3px 8px;border-bottom:1px dashed #c9b89a;}
.intro .meta-tbl td.k{color:#7a1f1a;width:110px;white-space:nowrap;}

/* 世系图 */
.cchart{position:absolute;left:120px;top:210px;width:600px;height:800px;}
.cwires{position:absolute;left:0;top:0;width:600px;height:800px;pointer-events:none;}
.gband{position:absolute;left:-58px;width:46px;border-right:1px solid #b8a688;display:flex;flex-direction:column;
  align-items:center;justify-content:center;writing-mode:vertical-rl;text-orientation:upright;color:#6b5a42;font-size:14px;letter-spacing:3px;}
.cperson{position:absolute;width:42px;height:74px;display:flex;justify-content:center;align-items:flex-start;}
.cpname{writing-mode:vertical-rl;text-orientation:upright;line-height:1;color:#241f19;}
.cperson.entry .cpname{color:#9b2b22;}
.carry{position:absolute;top:150px;left:120px;right:70px;font-size:17px;letter-spacing:2px;color:#9b2b22;
  border-top:1px solid #c0ab8a;border-bottom:1px solid #c0ab8a;padding:10px 14px;background:rgba(155,43,34,.06);}
.carry b{color:#7a1f1a;}

/* 户主详情 */
.finner{position:absolute;inset:52px 54px;}
.fcard{position:relative;border:2px solid #8a785c;margin-bottom:18px;padding:14px 20px 16px;background:rgba(255,255,255,.18);}
.fcard::before{content:"";position:absolute;inset:4px;border:1px solid #c0ab8a;pointer-events:none;}
.fcard h3{font-size:26px;letter-spacing:4px;color:#1a1510;margin-bottom:4px;}
.fcard .tags{font-size:15px;color:#7a1f1a;letter-spacing:2px;margin-bottom:8px;}
.fcard .row{font-size:16px;line-height:1.85;color:#3a3026;}
.fcard .row b{color:#7a1f1a;font-weight:normal;}
.fcard .divider{font-size:14px;color:#9b2b22;letter-spacing:3px;margin:6px 0 3px;border-top:1px dashed #c0ab8a;padding-top:5px;}
.fcard .chip{display:inline-block;margin:0 12px 2px 0;font-size:16px;}
.fcard .chip i{font-style:normal;color:#9b2b22;}
.fcard .person-line{font-size:15px;line-height:1.7;padding:3px 0;border-bottom:1px dotted #c9b89a;}
.fcard .person-line:last-child{border-bottom:none;}
.fcard .person-line b{color:#7a1f1a;font-weight:normal;}
.fcard .person-line .pl-name{color:#1a1510;font-size:16px;letter-spacing:1px;margin-right:10px;}

/* 彩色版：纯白底、去纹理与浅色装饰，保留朱红/暗红点缀 */
body.color-ed,body.color-ed .page{background:#fff !important;background-image:none !important;}
body.color-ed .intro .zb span,
body.color-ed .carry,
body.color-ed .fcard{background:#fff !important;}
body.color-ed .page::before{border-color:#8a7a60;}
body.color-ed .fcard{border-color:#5a4a38;}
body.color-ed .fcard::before,
body.color-ed .intro .sec h2,
body.color-ed .intro .meta-tbl td,
body.color-ed .fcard .divider,
body.color-ed .fcard .person-line{border-color:#9a8a70;}
body.color-ed .toolbar{background:#333;}

/* 黑白版：白底 + 全部纯黑文字，深灰线条，无任何彩色 */
body.ink-black *{color:#000 !important;border-color:#444 !important;}
body.ink-black .page::before,
body.ink-black .fcard::before{border-color:#444 !important;}
body.ink-black .cwires line{stroke:#333 !important;}

@page{size:__PAGE_SIZE__;margin:0;}
/* 开本适配：设计画布 A4(794x1123)，外层纸张盒按目标开本尺寸，内部等比缩放 */
.sheet{width:__PW_W__px;height:__PW_H__px;margin:0 auto 16px;position:relative;overflow:hidden;}
.sheet .page{transform:scale(__SX__,__SY__);transform-origin:top left;margin:0;}
@media print{
  html,body{background:#fff;}
  .sheet{width:__PW_W__px;height:__PW_H__px;margin:0;page-break-after:always;break-after:page;}
  .sheet:last-child{page-break-after:auto;break-after:auto;}
  .page{box-shadow:none;border:2px solid #4a3f30;}
  .toolbar{display:none !important;}
}
.toolbar{position:fixed;top:12px;left:12px;z-index:99;background:#7a1f1a;color:#fff;border:none;
  font-family:inherit;font-size:16px;padding:10px 22px;border-radius:4px;cursor:pointer;}
`

function buildCss() {
  return BASE_CSS
    .replace(/__PAGE_SIZE__/g, PAGE_SIZE)
    .replace(/__PW_W__/g, String(PAGE_W))
    .replace(/__PW_H__/g, String(PAGE_H))
    .replace(/__SX__/g, (1).toFixed(6))
    .replace(/__SY__/g, (1).toFixed(6))
}

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

function cnNum(n) {
  if (n < 10) return CN_DIGITS[n]
  if (n < 20) return '十' + (n % 10 ? CN_DIGITS[n % 10] : '')
  if (n < 100) return CN_DIGITS[Math.floor(n / 10)] + '十' + (n % 10 ? CN_DIGITS[n % 10] : '')
  return String(n)
}

// 图号：一、二、…、十、十一……（对应 py 里的 BIG 表）
function bigNum(n) {
  if (n < 10) return BIG_DIGITS[n]
  if (n < 20) return '拾' + (n % 10 ? BIG_DIGITS[n % 10] : '')
  if (n < 100) return BIG_DIGITS[Math.floor(n / 10)] + '拾' + (n % 10 ? BIG_DIGITS[n % 10] : '')
  return String(n)
}

function parseUtc8(s) {
  if (!s) return null
  const t = Date.parse(String(s).replace('Z', '+00:00'))
  if (isNaN(t)) return null
  // 偏移 8 小时后用 UTC 取值，得到 UTC+8 的年月日
  return new Date(t + TZ_OFFSET_MS)
}

function dayIndexOfDateStr(s) {
  const d = parseUtc8(s)
  if (!d) return null
  return Math.round(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) / 86400000)
}

export function buildBookHtml(data, options) {
  const opts = options || {}
  const ink = !!opts.ink
  const rawPeople = data && data.allPeople
  const ppl = Array.isArray(rawPeople) ? rawPeople : (rawPeople ? Object.values(rawPeople) : [])
  const meta = (data && data.meta) || {}
  const base = (data && data.baseInfo) || {}
  const about = (data && data.about) || {}

  const byid = {}
  for (const p of ppl) {
    if (p && p.id != null) byid[p.id] = p
  }

  function yearOf(obj) {
    if (obj == null) return null
    if (typeof obj === 'object') {
      const s = obj.date
      if (!s) return null
      const d = parseUtc8(s)
      return d ? d.getUTCFullYear() : null
    }
    const m = String(obj).slice(0, 4)
    return /^\d{4}$/.test(m) ? parseInt(m, 10) : null
  }

  // 精确生日（UTC+8 的日期序号），用于子女长幼排序；无精确日期返回 null
  function bdate(p) {
    const b = p && p.birthday
    if (b && typeof b === 'object' && b.date) {
      return dayIndexOfDateStr(b.date)
    }
    return null
  }

  function bday(p) {
    const ext = p.ext || {}
    if (ext.birthday) return String(ext.birthday)
    const y = yearOf(p.birthday)
    return y ? String(y) : '不详'
  }

  function dday(p) {
    const ext = p.ext || {}
    if (ext.deathday) return String(ext.deathday)
    const y = yearOf(p.deathday)
    if (y) return String(y)
    const by = yearOf(p.birthday)
    if (by && new Date().getFullYear() - by > 100) return '不详'
    return ''
  }

  function life(p) {
    const b = bday(p)
    const dd = dday(p)
    return dd ? b + '—' + dd : b
  }

  function spouseList(p) {
    const out = []
    for (const sp of (p.spouses || [])) {
      const s = sp.id ? byid[sp.id] : null
      let name, birth, native, edu, jobs
      if (s) {
        name = s.name
        birth = bday(s)
        native = s.nativePlace || ''
        edu = s.educational || ''
        jobs = (s.jobs || []).join('、')
      } else {
        // 只有 place（无 id）的配偶：姓名不详，籍贯取 place
        name = sp.name || '不详'
        birth = ''
        native = sp.place || ''
        edu = ''
        jobs = ''
      }
      const time = sp.time ? String(sp.time) : ''
      out.push({ name: name, birth: birth, native: native, edu: edu, jobs: jobs, time: time })
    }
    return out
  }

  function fieldRow(fields) {
    let html = ''
    for (const [k, v] of fields) {
      if (v) html += '<b>' + k + '</b> ' + esc(v) + '　'
    }
    return html
  }

  // ---------- 世系图数据 ----------
  // 与 tree 视图同口径：genID 非空 且 (fatherID 有效) 或始祖；含女儿
  const members = {}
  for (const p of ppl) {
    if (p && p.genID != null && ((p.fatherID != null && p.fatherID !== 0) || p.id === 1)) {
      members[p.id] = p
    }
  }
  const memberIds = []
  for (const p of ppl) {
    if (members[p.id] === p) memberIds.push(p.id)
  }
  // 户主详情专用口径：男丁（沿用工程 isFamilyOwner 的男性前提）
  const male = {}
  for (const i of memberIds) {
    if (members[i].sex) male[i] = members[i]
  }

  // 子女长幼序：有明确生日的按生日从小到大（长→幼）；无生日的按原数组顺序排在后面
  const children = {}
  for (const i of memberIds) children[i] = []
  for (const i of memberIds) {
    const p = members[i]
    const kids = (p.children || []).filter(function(c) { return c in members })
    const dated = kids.map(function(c) { return { c: c, bd: bdate(members[c]) } })
    const withDate = dated.filter(function(x) { return x.bd != null })
      .sort(function(a, b) { return (a.bd - b.bd) || (Number(a.c) - Number(b.c)) })
    const noDate = dated.filter(function(x) { return x.bd == null }).map(function(x) { return x.c })
    children[i] = withDate.map(function(x) { return x.c }).concat(noDate)
  }

  function childrenList(p) {
    const out = []
    const cids = children[p.id] || (p.children || []).filter(function(c) { return c in byid })
    for (const cid of cids) {
      const c = byid[cid]
      if (!c) continue
      let spName = ''
      let spNative = ''
      for (const sp of (c.spouses || [])) {
        const s = sp.id ? byid[sp.id] : null
        if (s) {
          spName = s.name
          spNative = s.nativePlace || sp.place || ''
          break
        } else if (sp.place) {
          spNative = sp.place
        }
      }
      out.push({
        sex: c.sex ? '子' : '女',
        name: c.name,
        birth: bday(c),
        native: c.nativePlace || '',
        edu: c.educational || '',
        jobs: (c.jobs || []).join('、'),
        sp_name: spName,
        sp_native: spNative
      })
    }
    return out
  }

  // DFS 先序长幼序号：从左到右排布的依据
  const order = {}
  let seq = 0
  const seenDfs = new Set()
  function dfs(i) {
    if (seenDfs.has(i)) return
    seenDfs.add(i)
    order[i] = seq++
    for (const c of (children[i] || [])) dfs(c)
  }
  if (children[1]) dfs(1)
  function orderVal(i) {
    return order[i] !== undefined ? order[i] : 1e9
  }

  function nodesOf(root) {
    const out = []
    const seen = new Set()
    function rec(i) {
      if (seen.has(i)) return
      seen.add(i)
      out.push(i)
      for (const c of (children[i] || [])) rec(c)
    }
    rec(root)
    return out
  }

  const allg = {}
  for (const i of memberIds) {
    const g = members[i].genID
    allg[g] = (allg[g] || 0) + 1
  }
  const gensAll = Object.keys(allg).map(Number).sort(function(a, b) { return a - b })
  let T = gensAll.length ? gensAll[gensAll.length - 1] : 1
  for (const g of gensAll) {
    if (allg[g] > W) { T = g - 1; break }
  }
  if (T < 1) T = 1

  const rootsT = memberIds.filter(function(i) {
    return members[i].genID === T && (children[i] || []).length > 0
  })
  rootsT.sort(function(a, b) { return orderVal(a) - orderVal(b) })

  const figs = []
  function addFig(ftype, root, lo, hi, ns) {
    const rows = {}
    for (let g = lo; g <= hi; g++) {
      const ids = ns.filter(function(i) { return members[i].genID === g })
      if (ids.length) rows[g] = ids
    }
    let maxw = 0
    for (const g in rows) maxw = Math.max(maxw, rows[g].length)
    figs.push({ type: ftype, root: root, from: lo, to: hi, rows: rows, maxw: maxw })
  }

  if (memberIds.length) {
    addFig('总图', 1, 1, T, memberIds.filter(function(i) { return members[i].genID <= T }))
    // 一分支一图：每页一个分支祖 + 其完整子树，严格单根。
    for (const br of rootsT) {
      const ns = nodesOf(br)
      const gs = ns.map(function(i) { return members[i].genID })
      addFig('分支', br, Math.min.apply(null, gs), Math.max.apply(null, gs), ns)
    }
  }

  // 每个图的承接信息
  for (let idx = 0; idx < figs.length; idx++) {
    const fig = figs[idx]
    if (fig.type === '总图') {
      fig.carry_kind = 'origin'
      fig.from_fig = null
      const minG = Math.min.apply(null, Object.keys(fig.rows).map(Number))
      fig.entry = fig.rows[minG]
      fig.entry_desc = members[fig.root].name
    } else {
      const r = fig.root
      fig.carry_kind = 'root'
      fig.from_fig = 1
      fig.entry = [r]
      fig.entry_desc = members[r].name + '（第' + cnNum(members[r].genID) + '世）'
    }
  }

  // ---------- 封面 ----------
  const title = String(meta.title || '家谱').trim()
  const update = about.updateTime || ''
  const cover = '<section class="page cover">' +
    '<div class="cframe"></div>' +
    '<div class="booktitle">' + esc(title) + '</div>' +
    '</section>'

  // ---------- 家族简介 ----------
  const zb = base['字辈表'] || []
  const zbHtml = zb.map(function(x) { return '<span>' + esc(x) + '</span>' }).join('')
  const fieldOrder = [['姓氏源流', '姓氏源流'], ['居住地', '居住地'], ['迁徙情况', '迁徙情况'], ['家规', '家规'], ['族训', '族训'], ['祠堂', '祠堂'], ['坟墓', '坟墓']]
  let rows = ''
  for (const [key, label] of fieldOrder) {
    const val = String(base[key] || '').trim()
    if (val) {
      rows += '<tr><td class="k">' + label + '</td><td>' + esc(val) + '</td></tr>'
    }
  }
  const zbSection = zb.length
    ? '<div class="sec"><h2>字辈表</h2><div class="zb">' + zbHtml + '</div></div>'
    : ''
  const intro = '<section class="page intro"><div class="inner">' +
    '<h1>家 族 简 介</h1>' +
    '<div class="sec"><table class="meta-tbl">' + rows +
    '<tr><td class="k">修谱时间</td><td>' + esc(update) + '</td></tr>' +
    '</table></div>' +
    zbSection +
    '</div><div class="pfoot">' + esc(title) + ' · 家族简介</div></section>'

  // ---------- 世系图 ----------
  function layoutTree(allids) {
    // 树形布局：子女按长幼从左到右依次占一列，父亲居中于首末子女之上。
    // 判根以 children 关系为准（与前端 tree 同口径），而非 fatherID。
    const xunit = {}
    const allSet = new Set(allids)
    const parent = {}
    for (const i of allids) {
      for (const c of (children[i] || [])) {
        if (allSet.has(c)) parent[c] = i
      }
    }
    let leaf = 0
    function rec(i) {
      if (i in xunit) return
      const kids = (children[i] || []).filter(function(c) { return allSet.has(c) })
      if (!kids.length) {
        xunit[i] = leaf
        leaf += 1
      } else {
        for (const k of kids) rec(k)
        xunit[i] = (xunit[kids[0]] + xunit[kids[kids.length - 1]]) / 2
      }
    }
    const roots = allids.filter(function(i) { return !(i in parent) })
    roots.sort(function(a, b) { return orderVal(a) - orderVal(b) })
    for (const r of roots) rec(r)
    // 兜底：若有节点未被覆盖（异常父子链），逐个补位
    for (const i of allids) {
      if (!(i in xunit)) {
        xunit[i] = leaf
        leaf += 1
      }
    }
    return { xunit: xunit, ncols: leaf }
  }

  function fx(v) {
    return Number(v).toFixed(1)
  }

  function renderFigFixed(fig, no) {
    const rowsOfFig = fig.rows
    const gens = Object.keys(rowsOfFig).map(Number).sort(function(a, b) { return a - b })
    const allids = []
    for (const g of gens) {
      for (const i of rowsOfFig[g]) allids.push(i)
    }
    const yOf = {}
    gens.forEach(function(g, gi) { yOf[g] = TOP + gi * ROW_STEP })

    const layout = layoutTree(allids)
    const spacing = CHART_W / Math.max(layout.ncols, 1)
    const pos = {}
    for (const i of allids) {
      const cx = (layout.xunit[i] + 0.5) * spacing
      const y = yOf[members[i].genID]
      pos[i] = { cx: cx, x: cx - PW / 2, y: y, by: y + PH }
    }

    // 连线：父亲的竖线精确落在子女横线区间的正中
    const lines = []
    for (const idv of allids) {
      const pa = pos[idv]
      const kids = (children[idv] || []).filter(function(c) { return c in pos })
      if (!kids.length) continue
      const kidYs = kids.map(function(k) { return pos[k].y })
      const midY = (pa.by + Math.min.apply(null, kidYs)) / 2
      const xs = kids.map(function(k) { return pos[k].cx })
      const minX = Math.min.apply(null, xs)
      const maxX = Math.max.apply(null, xs)
      lines.push('<line x1="' + fx(pa.cx) + '" y1="' + fx(pa.by) + '" x2="' + fx(pa.cx) + '" y2="' + fx(midY) + '" stroke="#6b5a42" stroke-width="1.1"/>')
      lines.push('<line x1="' + fx(minX) + '" y1="' + fx(midY) + '" x2="' + fx(maxX) + '" y2="' + fx(midY) + '" stroke="#6b5a42" stroke-width="1.1"/>')
      for (const k of kids) {
        lines.push('<line x1="' + fx(pos[k].cx) + '" y1="' + fx(midY) + '" x2="' + fx(pos[k].cx) + '" y2="' + fx(pos[k].y) + '" stroke="#6b5a42" stroke-width="1.1"/>')
      }
    }

    const entrySet = new Set(fig.entry)
    let maxrow = 0
    for (const g of gens) maxrow = Math.max(maxrow, rowsOfFig[g].length)
    const fs = maxrow <= 6 ? 24 : (maxrow <= 10 ? 22 : (maxrow <= 14 ? 19 : 17))
    const nodes = []
    for (const g of gens) {
      const y = yOf[g]
      const ids = rowsOfFig[g].slice().sort(function(a, b) { return orderVal(a) - orderVal(b) })
      nodes.push('<div class="gband" style="top:' + fx(y) + 'px;height:' + PH + 'px">第' + cnNum(g) + '世（' + ids.length + '）</div>')
      for (const idv of ids) {
        const p = pos[idv]
        const cls = 'cperson' + (entrySet.has(idv) ? ' entry' : '')
        nodes.push('<div class="' + cls + '" style="left:' + fx(p.x) + 'px;top:' + fx(p.y) + 'px"><span class="cpname" style="font-size:' + fs + 'px">' + esc(members[idv].name) + '</span></div>')
      }
    }
    const carry = fig.carry_kind === 'origin'
      ? '本图始祖　<b>' + esc(fig.entry_desc) + '</b>　为世系之始'
      : '本图分支祖 <b>' + esc(fig.entry_desc) + '</b>　转自第' + bigNum(fig.from_fig) + '图'
    const svg = '<svg class="cwires" viewBox="0 0 ' + CHART_W + ' ' + CHART_H + '">' + lines.join('') + '</svg>'
    return '<section class="page chart">' +
      '<div class="ph">第' + bigNum(no) + '图</div>' +
      '<div class="carry">' + carry + '</div>' +
      '<div class="cchart">' + svg + nodes.join('') + '</div>' +
      '<div class="pfoot">第' + bigNum(no) + '图　自第' + cnNum(fig.from) + '世至第' + cnNum(fig.to) + '世　' + esc(fig.type) + '</div>' +
      '</section>'
  }

  const figSections = []
  for (let idx = 0; idx < figs.length; idx++) {
    figSections.push(renderFigFixed(figs[idx], idx + 1))
  }

  // ---------- 户主详情 ----------
  const owners = memberIds.filter(function(i) {
    return male[i] && ((male[i].spouses && male[i].spouses.length) || (male[i].children && male[i].children.length))
  })
  owners.sort(function(a, b) {
    return (male[a].genID - male[b].genID) || (a - b)
  })

  function ownerCard(idv) {
    const p = male[idv]
    const father = byid[p.fatherID]
    const info = []
    info.push(['生卒', life(p)])
    if (p.nativePlace) info.push(['籍贯', p.nativePlace])
    if (p.educational) info.push(['学历', p.educational])
    if (p.jobs && p.jobs.length) info.push(['职业', p.jobs.join('、')])
    if (p.posts && p.posts.length) info.push(['职务', p.posts.join('、')])
    if (p.politicalStatus) info.push(['政治面貌', p.politicalStatus])
    const hab = p.habitation || []
    if (hab.length) info.push(['居住地', hab.join('、')])
    const infoHtml = info.map(function(f) {
      return f[1] ? '<b>' + f[0] + '</b> ' + esc(f[1]) : ''
    }).join('　')
    let tags = '第' + cnNum(p.genID) + '世'
    if (father) tags += '　之父 ' + esc(father.name)
    const sps = spouseList(p)
    const spLines = sps.map(function(s) {
      const flds = [['姓名', s.name], ['出生', s.birth], ['籍贯', s.native],
        ['学历', s.edu], ['职业', s.jobs], ['婚期', s.time]]
      return '<div class="person-line">' + fieldRow(flds) + '</div>'
    })
    const spHtml = spLines.join('') || '<div class="person-line">不详</div>'
    const kids = childrenList(p)
    const kidLines = kids.map(function(c) {
      const flds = [[c.sex, c.name], ['出生', c.birth], ['籍贯', c.native],
        ['学历', c.edu], ['职业', c.jobs]]
      let spTxt = ''
      if (c.sp_name) {
        spTxt = c.sp_name + (c.sp_native ? '（籍贯 ' + c.sp_native + '）' : '')
      } else if (c.sp_native) {
        spTxt = c.sp_native
      }
      if (spTxt) flds.push(['配偶', spTxt])
      return '<div class="person-line">' + fieldRow(flds) + '</div>'
    })
    const kidHtml = kidLines.join('') || '<div class="person-line">无子女记载</div>'
    const note = String(p.note || '').trim()
    const noteHtml = note ? '<div class="row"><b>备注</b> ' + esc(note) + '</div>' : ''
    return '<div class="fcard">' +
      '<h3>' + esc(p.name) + '</h3>' +
      '<div class="tags">' + tags + '</div>' +
      '<div class="row">' + infoHtml + '</div>' +
      '<div class="divider">配　偶</div>' +
      '<div class="row">' + spHtml + '</div>' +
      '<div class="divider">子　女</div>' +
      '<div class="row">' + kidHtml + '</div>' +
      noteHtml +
      '</div>'
  }

  // 动态装箱：按每张卡片估算高度累加，装不下就换页
  function cardHeight(idv) {
    const p = male[idv]
    const nsp = Math.max(1, spouseList(p).length)
    const nk = Math.max(1, childrenList(p).length)
    const note = String(p.note || '').trim() ? 1 : 0
    return CARD_BASE + (nsp + nk) * CARD_LINE_H + note * 30
  }

  const pages = []
  let cur = []
  let curH = 0
  for (const idv of owners) {
    const h = cardHeight(idv)
    if (cur.length && curH + h > BUDGET) {
      pages.push(cur)
      cur = []
      curH = 0
    }
    cur.push(idv)
    curH += h
  }
  if (cur.length) pages.push(cur)

  const familySections = []
  let doneCount = 0
  for (let pi = 0; pi < pages.length; pi++) {
    const chunk = pages[pi]
    const cards = chunk.map(ownerCard).join('')
    const start = doneCount + 1
    doneCount += chunk.length
    familySections.push('<section class="page family">' +
      '<div class="ph">第' + cnNum(pi + 1) + '页</div>' +
      '<div class="finner">' + cards + '</div>' +
      '<div class="pfoot">户主家庭详情　' + start + '–' + doneCount + ' / ' + owners.length + '</div>' +
      '</section>')
  }

  // 每个 section.page 包一层 .sheet 纸张盒
  const sections = [cover, intro].concat(figSections, familySections)
  const wrapped = sections.map(function(s) { return '<div class="sheet">' + s + '</div>' }).join('')

  const edition = ink ? '黑白' : '彩色'
  const bodyClass = ink ? 'color-ed ink-black' : 'color-ed'
  return '<!DOCTYPE html><html lang="zh-CN"><head><meta charset="UTF-8">\n' +
    '<title>' + esc(title) + '-' + edition + '</title><style>' + buildCss() + '</style></head>' +
    '<body class="' + bodyClass + '">' + wrapped + '</body></html>'
}
