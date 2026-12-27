'use strict'
const fs = require('node:fs')
const path = require('node:path')
const root = path.resolve(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, 'src', file), 'utf8')
const modules = [
  'brush', 'paint', 'inscriptions', 'ink', 'fire', 'pond',
  'journey', 'sfx', 'reading', 'app'
]
const blocks = {
  '/*STYLE*/': read('layout.css'),
  '<!--MARK-->': read('mark.svg'),
  '/*CODE*/': modules.map(name => read(name + '.js')).join('\n;\n')
}

let html = read('shell.html')
for (const [marker, value] of Object.entries(blocks)) {
  if (!html.includes(marker)) throw new Error('模板缺少标记 ' + marker)
  html = html.replace(marker, () => value)
}

const output = path.join(root, 'index.html')
if (process.argv.includes('--check')) {
  if (fs.readFileSync(output, 'utf8') !== html) {
    throw new Error('index.html 与源码不一致，请运行 node scripts/build.cjs')
  }
  console.log('index.html 与源码一致')
} else {
  fs.writeFileSync(output, html)
  console.log('已生成 index.html')
}
