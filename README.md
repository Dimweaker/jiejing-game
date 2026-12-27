<p align="center">
  <a href="https://dimweaker.github.io/jiejing-game/"><img src="previews/jiejing.gif" width="100%" alt="借景 · 山水廿四景。点击画卷，进入游戏"></a>
</p>

<p align="center">
  两岸青山相对出，孤帆一片日边来。<br>
  <sub>李白《望天门山》</sub>
</p>

<p align="center">
  <a href="https://dimweaker.github.io/jiejing-game/"><img src="previews/play.svg" width="144" alt="在线游玩"></a>&nbsp;&nbsp;
  <a href="https://github.com/Dimweaker/jiejing-game/releases/latest/download/jiejing.html"><img src="previews/download.svg" width="144" alt="下载离线版"></a>
</p>

<p align="center">
  <sub>借景　 ·　 像素山水解谜　 ·　 四卷二十四景　 ·　 鼠标操作　 ·　 无时限　 ·　 <a href="https://github.com/Dimweaker/jiejing-game/releases/latest">版本说明</a></sub>
</p>

## 四卷山水

<table>
  <tr>
    <td width="50%" align="center">
      <img src="previews/spring.png" width="100%" alt="两座石桥横跨春水，红帆停在桥间"><br>
      <strong>卷一　照影</strong>　<sub>01 — 06</sub><br>
      <sub>两水夹明镜，双桥落彩虹。</sub>
    </td>
    <td width="50%" align="center">
      <img src="previews/night.png" width="100%" alt="竹影下的三艘渔舟，船灯与月光倒映在江面"><br>
      <strong>卷二　分光</strong>　<sub>07 — 12</sub><br>
      <sub>一灯何似千灯，千灯争如一月。</sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="previews/autumn.png" width="100%" alt="秋山红叶下，鲤鱼游过红白莲花"><br>
      <strong>卷三　荷动</strong>　<sub>13 — 18</sub><br>
      <sub>水中细数千红紫，点对山花一一同。</sub>
    </td>
    <td align="center">
      <img src="previews/snow.png" width="100%" alt="雪山、红梅与月下归舟"><br>
      <strong>卷四　归舟</strong>　<sub>19 — 24</sub><br>
      <sub>风鸣两岸叶，月照一孤舟。</sub>
    </td>
  </tr>
</table>

查慎行的《舟夜书所见》分作「孤光」和「满河星」两景。翻到后半首，灯还在原来那条船上。

## 初次入画

- **游玩**　用桌面浏览器[直接开始](https://dimweaker.github.io/jiejing-game/)，或下载 [jiejing.html](https://github.com/Dimweaker/jiejing-game/releases/latest/download/jiejing.html)，双击即可离线游玩。只有打开原诗出处时需要联网。
- **品题**　鼠标悬停在诗句上，画中相应的景物会亮起。点击可读诗意和出处。「提示」可逐层展开。
- **试错**　随时撤回或重置。也可以从「选关」跳到喜欢的景，从该景的默认开局开始。
- **藏景**　通关后点击「收藏画卷」，便能把这幅画连同题诗存为 2560 × 1072 的 PNG。在「选关」里还可以翻阅画册。

进度保存在当前浏览器。网页版和离线版的存档各自独立，离线文件换位置后也可能读不到原来的进度。

<details>
<summary><strong>查看实际游玩画面</strong>　双桥与满河星</summary>

![第四景「双桥」中，鼠标悬停在诗句上时的画面](previews/bridges.png)
![第八景「满河星」中的渔火与倒影](previews/lanterns.png)

</details>

<details>
<summary><strong>开发与测试</strong>　从源码生成单文件游戏</summary>

使用 Node.js 18 或更高版本。在仓库根目录运行以下命令，无需安装依赖。

```sh
node scripts/build.cjs
node scripts/build.cjs --check
node scripts/test.cjs
```

构建脚本将样式、题字、关卡和绘图代码打包进 `index.html`。`--check` 检查成品与源码是否一致。测试会枚举各景的默认开局与前一景传入的开局，逐步检查点击位置、状态转换和通关结果。

| 位置 | 内容 |
| --- | --- |
| [brush.js](src/brush.js) · [paint.js](src/paint.js) | Canvas 像素笔触、山水构图、倒影和动画 |
| [ink.js](src/ink.js) · [fire.js](src/fire.js) · [pond.js](src/pond.js) | 关卡规则、景物互动和跨关继承 |
| [journey.js](src/journey.js) | 状态转换、鼠标命中与解法搜索 |
| [inscriptions.js](src/inscriptions.js) · [reading.js](src/reading.js) | 古诗、出处和题诗互动 |
| [app.js](src/app.js) · [sfx.js](src/sfx.js) | 操作、存档、画册与合成音效 |
| [shell.html](src/shell.html) · [layout.css](src/layout.css) · [mark.svg](src/mark.svg) | 页面、样式与题字 |

发布新版本时，先将同名版本说明（如 [v1.0.0.md](releases/v1.0.0.md)）随游戏提交并推送对应标签，再在 `main` 更新 [releases/latest](releases/latest)。GitHub Actions 会检出该标签，通过测试后发布 HTML 和 ZIP。在线版使用 `gh-pages` 分支根目录的 `index.html`。

</details>
