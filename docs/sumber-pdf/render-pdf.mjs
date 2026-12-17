import { chromium } from 'playwright-core'
import { pathToFileURL } from 'node:url'
import { writeFileSync } from 'node:fs'

const [, , htmlPath, pdfPath, footerLeft] = process.argv
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const browser = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' })
try {
  const page = await browser.newPage()
  const problems = []
  page.on('console', (m) => { if (m.type() === 'error') problems.push('console: ' + m.text()) })
  page.on('requestfailed', (r) => problems.push('gagal muat: ' + r.url()))
  await page.goto(pathToFileURL(htmlPath).href, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  const info = await page.evaluate(() => ({
    broken: [...document.images].filter((i) => !i.complete || i.naturalWidth === 0).map((i) => i.getAttribute('src')),
    n: document.images.length,
    font: document.fonts.check('10pt "Segoe UI"'),
  }))
  if (info.broken.length || problems.length) { console.error('MASALAH:', info.broken, problems); process.exit(2) }
  const footer = `<div style="width:100%;font-family:'Segoe UI',Arial,sans-serif;font-size:7.5pt;color:#888;padding:0 15mm;display:flex;justify-content:space-between;"><span>${esc(footerLeft)}</span><span>Halaman <span class="pageNumber"></span> dari <span class="totalPages"></span></span></div>`
  const buf = await page.pdf({
    format: 'A4', printBackground: true, displayHeaderFooter: true,
    headerTemplate: '<div></div>', footerTemplate: footer,
    margin: { top: '14mm', bottom: '16mm', left: '15mm', right: '15mm' },
  })
  writeFileSync(pdfPath, buf)
  console.log(`OK ${pdfPath} | ${buf.length} byte | ${info.n} gambar | Segoe UI tersedia: ${info.font}`)
} finally {
  await browser.close()
}
