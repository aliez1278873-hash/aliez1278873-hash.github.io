# 个人作品集

[网站](https://aliez1278873-hash.github.io/) · [English](README.en.md)

网站包含 [RecallAgent](https://github.com/aliez1278873-hash/RecallAgent)、[VersionRAG](https://github.com/aliez1278873-hash/VersionRAG) 和 [科研文献 PDF 精读工具](https://github.com/aliez1278873-hash/academic-translator)。项目介绍按语言放在 `src/content/zh` 和 `src/content/en`。同名文件会互相链接。`repo` 指向源码，`order` 控制同一天发布的项目顺序。

使用 Node.js 24。先运行 `npm ci`，然后执行 `npm run dev`。更改后运行 `npm run check`、`npm run build` 和 `npm run check:site`。印刷版由 `npm run export:pdf` 在构建后生成，再构建一次即可加入下载链接。需要有 Edge 或 Chrome。

联系信息在 `src/data/profile.ts`，站点文案和主题在 `src/data/site.ts`。
