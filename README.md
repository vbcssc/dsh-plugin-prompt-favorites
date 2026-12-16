---
description: "A standalone dsh Web plugin: save reusable prompts in the right Sidebar and fill them back into the Session composer."
kind: "package-reference"
---

# dsh-plugin-prompt-favorites

English | [中文](README.zh.md)

## Summary

Save the prompts you reuse and get them back in one click. The plugin adds a 提示词收藏 page to the right Sidebar, opened from the start page's **More tools** card or the View tabs' **More** menu: a browser-local collection of titled prompts, searched by title or text, and written back into the current Session's composer — appended below a draft you already started, never replacing it.

This is a standalone plugin. It registers through the published client extension points, ships its own build, and installs into a profile like any other third-party bundle; nothing in the harness repository changes.

## Table of Contents

- [Install](#install)
- [What it adds](#what-it-adds)
- [The page](#the-page)
- [The collection](#the-collection)
- [Working on the plugin](#working-on-the-plugin)
- [Known limitations](#known-limitations)

-----

<a id="install"></a>
## Install

- **From the Web UI** — open **Plugins**, choose **Install a third-party plugin**, and give the package name once published, or the absolute path of this directory.
- **From the CLI** — `pnpm dsh plugin --profile web add /absolute/path/to/dsh-plugin-prompt-favorites`, then restart the server. The profile records a `link:` dependency for a local directory, so editing the build output is picked up on restart.

The package declares one bundle patch (`cordis.patch.yml`) with a single row, `prompt-favorites`, named by the package itself: that row is what the shell attaches the browser half to.

<a id="what-it-adds"></a>
## What it adds

- **The tab type** — `ctx.sidebarRightTabs.register(...)` with kind `prompt-favorites` and id `dsh-plugin-prompt-favorites`. The band stays at its default, `extension`, because this type ships outside the product. The type contributes no guide card, so the start page keeps its own cards.
- **The More menu rows** — one entry in the start page's `sidebar.right.tab.guide.actions` list and one in the Conversation View tab row's `conversation.session.header.views.actions` list, so 提示词收藏 sits under **More tools** and under the View tabs' **More** menu instead of taking a card of its own. It renders the shared save glyph; the plugin ships no artwork of its own.
- **The page body** — the keyed `sidebar.right.pane.tab` seat under that id, with the `promptFavorites` dictionaries in the eight languages dsh ships.
- **The stylesheet** — one `<style>` element injected by the plugin body and removed on disposal, written against the shell's `--dsw-*` tokens. A standalone bundle carries no CSS Modules pipeline, so the sheet travels as text.

The plugin reads five services: `sidebarRightTabs`, `sidebarRight`, `slots`, `locale`, and `sessions`. The browser bundle requests only baseline modules the shell already carries — `react`, `react/jsx-runtime`, `@deepseek-ai/dsh-client-store`, and `@deepseek-ai/dsh-client-ui-primitives` — and everything else is inlined.

<a id="the-page"></a>
## The page

The header holds the search field and the new-favorite button. A row shows its title, its prompt text clipped to four lines, and four actions: fill the composer, copy to the clipboard, edit, and delete. Deleting takes two presses — the trash icon becomes a confirming pair, and the choice is lost when another row's action or an edit starts. Copy answers in place. Filling a Session that has no composer reports it on the row instead of pretending to write.

The editor sits between the header and the list. Enter saves, Escape and cancel close it without saving, and the save button stays disabled while the prompt is blank. A blank title is derived from the prompt's first line, so a saved prompt always has a name to search for.

Search matches title and text case-insensitively. A blank query lists everything; a query with no match keeps the empty result inside the page.

Filling goes through the Session's retained scope: the plugin resolves `ctx.sessions.scope(sessionId)`, takes its `conversation` service, and writes through `input.for(scope)`, so drafts and focus stay owned by the conversation plugin.

<a id="the-collection"></a>
## The collection

The collection lives in this browser's `localStorage` under `dsh.prompt-favorites.v1`, written as `{ version: 1, items }` with newest first. Loading accepts unknown JSON: a document with another version tag, malformed JSON, or a record missing its id, text, or timestamps is dropped rather than repaired, so a newer format is never read as a broken older one. Titles are bounded at 120 characters and prompts at 20000; both are clipped on read as well as on write.

Storage is the only durable boundary. A denied or full store leaves the in-memory collection usable and the next write retries.

<a id="working-on-the-plugin"></a>
## Working on the plugin

```sh
pnpm install          # once, for tsdown, vitest, React, and the testing library
pnpm build            # lib/index.js (Host half) and lib/client.js (loader closure)
pnpm test             # 51 specs over the collection, the bridge, the page, and the registrations
pnpm check            # asserts the built closure's id, exports, and requested modules
```

The build is self-contained: `tsdown.config.ts` wraps the browser half in the shell's loader envelope and treats only the baseline module table as external, and `pnpm install` gives the directory its own tsdown, vitest, React, and testing library. The exception is the shared client code the tests execute: the Cordis runtime plus the `ui-primitives` and `client-store` sources resolve from a dsh checkout beside this directory, named in `vitest.config.ts`. An installed copy takes those from its profile instead, which is what `peerDependencies` describes.

<a id="known-limitations"></a>
## Known limitations

- **One browser, one collection.** Favorites are not stored in the Session log and do not sync between browsers, profiles, or machines; clearing site data removes them.
- **No ordering or tags.** Records keep insertion order with the newest first; there is no pinning, manual order, folder, or tag.
- **No import or export.** Moving a collection means recreating its prompts.
- **Filling needs a resident composer.** The addressed Session must be open in this browser with its Conversation mounted; otherwise the row reports that this Session has no composer to fill, and the copy action remains the fallback.
- **Silent persistence failures.** A denied or full `localStorage` is not reported, so a reader cannot tell from the page that the collection will not survive a reload.
- **Dictionaries move with dsh.** The page's copy ships in the eight languages dsh ships today; a language dsh adds later falls back to English until this package carries it.
