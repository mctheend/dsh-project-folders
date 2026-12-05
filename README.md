# Project folders · 项目文件夹

> A DeepSeek Harness plugin: a Host-only bundle with no build step and no dependencies.
> Install: clone this repository, then use **Plugins** → **Add plugin** → local directory (or `plugin_manager` `install_bundle` with this directory).

A small Host-only DeepSeek Harness bundle with a single job: add one system-prompt section that tells the model to give every project its own folder inside the workspace instead of dropping files into the workspace root.

## What it adds

One global prompt section, `workspace:project-folders`, order `100` — after the deployment persona and before plan/tool policy. It is registered with `interpolate: false`, so the text is always sent literally. Verbatim:

```markdown
## Project folders

Keep the workspace root tidy: a new project gets its own folder, and all of its files stay inside it.

- When a task creates or changes files, first pick a short kebab-case name, create `<workspace>/<name>/`, and tell the user the path. Then do all of that project's work there.
- Write every file for the project — sources, scripts, notes, data, downloads, temporary and generated files — inside that folder, never directly in the workspace root, and run commands with it as the working directory so relative paths, caches, and logs stay contained.
- Reuse the same folder for later steps of the same project; start a new one only for a genuinely different project.
- If a file must live outside the folder — an existing project the user pointed at, or a path the user named — say why before writing it.
- Delete throwaway files, and keep intermediates in a `tmp/` subfolder instead of beside the deliverables.
```

## Turning it on and off

- **Off:** the **Plugins** page → **Installed** → turn this bundle's switch off. The row leaves the composed profile, Cordis disposes the effect, and the section disappears from the next request. No restart.
- **On:** turn the same switch back on. The patch re-inserts the row and the section returns. No restart.
- **Advanced:** a profile patch may set `enabled: false` on the `project-folders` row; `apply` then registers nothing.

There is no settings form: this package declares no `Config` (a linked local bundle has no `node_modules`, so it cannot import the schema library). The switch is the bundle row itself.

## Limits

- This is prompt guidance, not enforcement. Nothing stops the model from writing outside the folder; it only makes the convention explicit and default.
- Existing loose files in the workspace root are not moved. Delete or tidy them by hand.
- The text is fixed in `index.js`; edit and reinstall the directory to change it. The section costs roughly 160 words of prompt space in every request while the bundle is on.

## Files

| File | Purpose |
|---|---|
| `index.js` | Host plugin: exports `apply`, `inject`, and the section constants |
| `cordis.patch.yml` | Inserts the `project-folders` row into the profile |
| `locale/en.json`, `locale/zh.json` | Plugin Manager title and description |
| `icon.svg` | Original 36×36 flat icon |
| `test/apply.test.cjs` | Stub-context test: registers one section when on, nothing when off |

## 中文说明

这个插件只做一件事：在系统提示词里加一段规则，要求模型在开始一个项目时，自己取一个简短的英文短横线名字，在工作区里新建这个文件夹，之后该项目的源码、脚本、笔记、数据、下载、临时文件和生成物全部写在这个文件夹里，不再往工作区根目录直接放新文件。

- 新增的是全局提示词段落 `workspace:project-folders`，排序值 100：位于部署人格之后、计划与工具策略之前，随每次请求发送。
- 关闭：在「插件」页面 →「已安装」里关掉本组合包的开关，提示词段落立刻消失；重新打开即时恢复，都不用重启。
- 也可以在 profile 补丁里给 `project-folders` 这一行写 `enabled: false`。
- 这只是提示，不是强制：模型仍可能因为用户指定的路径而在别处读写，也不会自动搬走根目录里已有的散落文件。文字固定写在 `index.js`，要改就改完重装这个目录。开着时每次请求大约多花 160 词。
