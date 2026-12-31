// Prints the CV in Portuguese and in English, one A4 page each.
//
//   node cv/build.mjs                                 -> public/assets/cv, for the site, without the phone
//   CV_PHONE="..." CV_OUT=<folder> node cv/build.mjs  -> to send to companies. Keep it out of the repository, which is public.
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { CV } from './content.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const { chromium } = createRequire(import.meta.url)('playwright')
const phone = process.env.CV_PHONE
const out = resolve(process.env.CV_OUT ?? join(here, '../public/assets/cv'))
mkdirSync(out, { recursive: true })
// One file for each weight: a variable font would be printed as drawings, which some recruiting software cannot read
const face = (weight) => `@font-face{font-family:G;font-weight:${weight};src:url(data:font/woff2;base64,${readFileSync(join(here, `fonts/schibsted-grotesk-${weight}.woff2`)).toString('base64')})}`

const css = `
${[400, 500, 640].map(face).join('\n')}
@page{size:A4;margin:0}
*{margin:0;padding:0;box-sizing:border-box}
html{-webkit-print-color-adjust:exact}
body{width:210mm;height:297mm;padding:10.5mm 13mm 8mm;position:relative;font:400 8.9pt/1.44 G,sans-serif;color:#26314f;font-variant-ligatures:none;overflow:hidden}
/* The line of the portfolio: when and what on one side, the work on the other */
body::before{content:'';position:absolute;top:0;bottom:0;left:43mm;width:.5mm;background:#2f56d8}
a{color:inherit;text-decoration:none}
header,.row{display:grid;grid-template-columns:27mm 1fr;column-gap:6mm}
header>*{grid-column:2}
h1{font-size:27pt;line-height:1;font-weight:640;letter-spacing:-.035em;color:#0b1f5e}
.role{font-size:12pt;font-weight:500;color:#0b1f5e;margin-top:2mm}
.contact{margin-top:2.2mm;color:#0b1f5e}
.contact span{white-space:nowrap;margin-right:4mm}
.contact a{border-bottom:.2mm solid #9db0ee}
section{margin-top:3.7mm}
h2{grid-column:1;grid-row:1;font-size:9.6pt;font-weight:640;color:#0b1f5e;line-height:1.35}
.row>div{grid-column:2}
/* No absolute positions here: they would put these last for software that reads the PDF */
.job{margin-bottom:1.8mm;display:grid;grid-template-columns:27mm 1fr;column-gap:6mm;margin-left:-33mm}
.job:last-child{margin-bottom:0}
.job>*{grid-column:2}
.job>.when{grid-column:1;grid-row:1;color:#4c5a83;font-size:8.3pt;line-height:1.52}
.first>.when{margin:4.9mm 0 -4.9mm}
h3{font-size:9.6pt;font-weight:640;color:#0b1f5e;line-height:1.35}
h3 span{font-weight:400;color:#26314f}
ul{list-style:none}
li{padding-left:3mm;text-indent:-3mm}
li::before{content:'–';display:inline-block;width:3mm;text-indent:0;color:#2f56d8}
.project{margin-bottom:1.2mm}.project:last-child{margin-bottom:0}
.tech{color:#4c5a83}.tech i{font-style:normal;white-space:nowrap}
.skill b{color:#0b1f5e;font-weight:640}
`
const esc = (s) => s.replace(/&/g, '&amp;')
const page = (c, lang) => `<!doctype html><html lang="${lang}"><meta charset="utf-8"><title>${c.title}</title><meta name="author" content="Daniel Silva"><style>${css}</style>
<header><h1>Daniel Silva</h1><p class="role">${c.role}</p>
<p class="contact"><span>${c.place}</span>${phone ? `<span>${lang === 'en' ? '+351 ' : ''}${phone}</span>` : ''}<span><a href="mailto:danielsilva.eng.pt@gmail.com">danielsilva.eng.pt@gmail.com</a></span><br>
<span><a href="https://danielsilvaengpt.github.io/portfolio/">danielsilvaengpt.github.io/portfolio</a></span><span><a href="https://www.linkedin.com/in/daniel-silva-eng-pt/">linkedin.com/in/daniel-silva-eng-pt</a></span><span><a href="https://github.com/danielsilvaengpt">github.com/danielsilvaengpt</a></span></p></header>
<section class="row"><h2>${c.heads[0]}</h2><div><p>${c.profile}</p></div></section>
<section class="row"><h2>${c.heads[1]}</h2><div>${c.jobs.map((j, i) => `<article class="job${i ? '' : ' first'}"><h3>${j.what}<span>, ${j.where}</span></h3><p class="when">${j.when}</p><ul>${j.did.map((d) => `<li>${d}</li>`).join('')}</ul></article>`).join('')}</div></section>
<section class="row"><h2>${c.heads[2]}</h2><div>${c.projects.map((p) => `<article class="project"><h3>${p.name}<span>, ${p.kind}</span></h3><p>${p.text} <span class="tech">${p.tech.split(', ').map((t) => `<i>${t}</i>`).join(', ')}</span></p></article>`).join('')}</div></section>
<section class="row"><h2>${c.heads[3]}</h2><div>${c.skills.map(([k, v]) => `<p class="skill"><b>${k}:</b> ${v}</p>`).join('')}</div></section>
<section class="row"><h2>${c.heads[4]}</h2><div>${c.study.map((s, i) => `<article class="job${i ? '' : ' first'}" style="margin-bottom:1.1mm"><h3>${s.what}</h3><p class="when">${s.when}</p><p>${s.where}</p></article>`).join('')}</div></section></html>`

const browser = await chromium.launch()
for (const [lang, c] of Object.entries(CV)) {
  const tab = await browser.newPage({ viewport: { width: 794, height: 1123 } })
  await tab.setContent(esc(page(c, lang)).replace(/&amp;(?=\w+;)/g, '&'))
  await tab.evaluate(() => document.fonts.ready)
  const end = await tab.evaluate(() => Math.max(...[...document.querySelectorAll('section')].map((s) => s.getBoundingClientRect().bottom)))
  if (end > 1123 - 26) throw new Error(`${lang} does not fit on the page: ${Math.round(end)} of 1097`)
  await tab.pdf({ path: join(out, `Daniel_Silva_CV_${lang.toUpperCase()}.pdf`), preferCSSPageSize: true, printBackground: true, tagged: true })
  console.log(lang, 'ends at', Math.round(end), 'of 1123')
}
await browser.close()
