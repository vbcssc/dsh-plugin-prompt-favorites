---
description: "独立的 dsh Web 插件：在右侧 Sidebar 收藏常用提示词，并一键填回会话输入框。"
kind: "package-reference"
---

# dsh-plugin-prompt-favorites

[English](README.md) | 中文

## 摘要

把反复使用的提示词存起来，一键取回。插件在右侧 Sidebar 新增「提示词收藏」页面，从起始页的「更多工具」卡片或 View 标签行的「更多」菜单进入：一份浏览器本地的带标题提示词集合，可按标题或内容搜索，并把选中的提示词写回当前会话的输入框——追加在已有草稿之后，不覆盖它。

这是一个独立插件：它通过已发布的客户端扩展点注册，自带构建，像其它第三方 bundle 一样安装进 profile，不修改 dsh 仓库里的任何东西。

## 目录

- [安装](#install)
- [新增了什么](#what-it-adds)
- [页面](#the-page)
- [集合](#the-collection)
- [开发插件](#working-on-the-plugin)
- [已知限制](#known-limitations)

-----

<a id="install"></a>
## 安装

- **在 Web 界面里** —— 打开 **插件**，选择 **安装第三方插件**，填入发布后的包名，或这个目录的绝对路径。
- **在命令行里** —— `pnpm dsh plugin --profile web add /绝对路径/dsh-plugin-prompt-favorites`，然后重启服务。本地目录会在 profile 里记成 `link:` 依赖，改动构建产物后重启即可生效。

包声明了一个 bundle 补丁（`cordis.patch.yml`），其中只有一行 `prompt-favorites`，名称就是包名：浏览器半边正是挂到这一行上的。

<a id="what-it-adds"></a>
## 新增了什么

- **标签类型** —— `ctx.sidebarRightTabs.register(...)`，kind 为 `prompt-favorites`，id 为 `dsh-plugin-prompt-favorites`。档位保持默认的 `extension`，因为这个类型属于产品之外。该类型不贡献起始页卡片，卡片位置留给产品自己的入口。
- **更多菜单行** —— 起始页 `sidebar.right.tab.guide.actions` 列表与会话 View 标签行 `conversation.session.header.views.actions` 列表里各一项，因此「提示词收藏」同时出现在「更多工具」卡片和 View 标签的「更多」菜单里，而不再单独占一张起始页卡片。图标复用共享的保存图标，插件不自带美术资源。
- **页面主体** —— 该 id 下键控的 `sidebar.right.pane.tab` 座位，带 dsh 八种发布语言的 `promptFavorites` 字典。
- **样式表** —— 由插件主体注入、销毁时移除的一个 `<style>` 元素，只使用 shell 的 `--dsw-*` 令牌。独立 bundle 没有 CSS Modules 流水线，所以样式以文本形式随包发布。

插件读取五个服务：`sidebarRightTabs`、`sidebarRight`、`slots`、`locale`、`sessions`。浏览器 bundle 只请求 shell 已携带的基线模块——`react`、`react/jsx-runtime`、`@deepseek-ai/dsh-client-store`、`@deepseek-ai/dsh-client-ui-primitives`——其余全部内联。

<a id="the-page"></a>
## 页面

页头是搜索框与新建按钮。每行显示标题、截断到四行的提示词正文，以及四个操作：填入输入框、复制、编辑、删除。删除需要两次点击——垃圾桶图标变成一对确认按钮，开始编辑或操作别的行都会放弃这次确认。复制在原处回答。目标会话没有输入框时，填入操作在该行就地报告，而不是假装写入。

编辑器位于页头与列表之间。回车保存，Escape 与取消不保存即关闭，提示词为空时保存按钮保持禁用。名称为空时取提示词首行，因此每条收藏都有可用于搜索的名字。

搜索对标题与正文做不区分大小写的匹配。空查询列出全部；没有匹配时，空结果留在页面内。

填入通过会话的保留作用域完成：插件解析 `ctx.sessions.scope(sessionId)`，取该作用域的 `conversation` 服务，并通过 `input.for(scope)` 写入，草稿与焦点始终归对话插件所有。

<a id="the-collection"></a>
## 集合

集合存放在本浏览器的 `localStorage`，键为 `dsh.prompt-favorites.v1`，写作 `{ version: 1, items }`，最新在前。读取接受未知 JSON：版本标记不符、JSON 损坏，或缺 id、正文、时间戳的记录会被丢弃而不是修补，因此新格式不会被当作旧的损坏数据读入。标题上限 120 字符，提示词上限 20000 字符，读写两侧都会截断。

存储是唯一的持久化边界。存储被拒绝或写满时，内存中的集合照常可用，下一次写入重试。

<a id="working-on-the-plugin"></a>
## 开发插件

```sh
pnpm install          # 一次，安装 tsdown、vitest、React 与测试库
pnpm build            # 生成 lib/index.js（Host 半边）与 lib/client.js（loader 闭包）
pnpm test             # 51 个用例：集合、桥接、页面、注册
pnpm check            # 校验构建产物的 id、导出与所需模块
```

构建是自足的：`tsdown.config.ts` 把浏览器半边包进 shell 的 loader 信封，只把基线模块表当作外部依赖；`pnpm install` 会给这个目录装上自己的 tsdown、vitest、React 与测试库。唯一的例外是测试要执行的共享客户端代码——Cordis 运行时以及 `ui-primitives`、`client-store` 的源码从本目录旁边的 dsh 检出解析，路径写在 `vitest.config.ts` 里。安装后的副本改由 profile 提供它们，这正是 `peerDependencies` 描述的关系。

<a id="known-limitations"></a>
## 已知限制

- **一个浏览器一份集合。** 收藏不写入会话日志，也不会在浏览器、配置或机器之间同步；清除站点数据即丢失。
- **没有排序与标签。** 记录按插入顺序、最新在前；没有置顶、手动排序、分组或标签。
- **没有导入导出。** 迁移集合只能重新录入提示词。
- **填入需要常驻输入框。** 目标会话必须在本浏览器打开且 Conversation 已挂载；否则该行报告此会话没有可填入的输入框，复制仍是退路。
- **持久化失败是静默的。** `localStorage` 被拒绝或写满时不会报告，读者无法从页面得知集合不会在刷新后保留。
- **字典随 dsh 走。** 页面文案覆盖 dsh 当前的八种发布语言；dsh 之后新增的语言在插件补上之前会回退到英文。
