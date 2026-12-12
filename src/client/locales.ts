/**
 * `promptFavorites` namespace dictionaries, and the namespace's declaration.
 *
 * The namespace merge lives with its key set so that any module naming
 * `TranslateNS<'promptFavorites'>` or `PropsLocale<'promptFavorites'>` needs
 * only this file, whichever entry a program loads first.
 */
import type {} from '@deepseek-ai/dsh-client-ui-slots'

declare module '@deepseek-ai/dsh-client-ui-slots' {
  interface LocaleNamespaceMap {
    /** Saved-prompt page copy: tab name, guide card, search, editor, and row actions. */
    promptFavorites: PromptFavoritesKey
  }
}

/** Dictionary namespace of the prompt favorites page. */
export const NS = 'promptFavorites'

/** Simplified Chinese dictionary and key-set source of truth. */
export const zh = {
  "type.label": "提示词收藏",
  "guide.title": "提示词收藏",
  "guide.description": "保存常用提示词，一键填回输入框",
  "search.label": "搜索收藏的提示词",
  "search.placeholder": "搜索标题或内容",
  "new": "新建收藏",
  "editor.create": "新建提示词",
  "editor.edit": "编辑提示词",
  "editor.title": "名称",
  "editor.titlePlaceholder": "名称，留空时取提示词首行",
  "editor.text": "提示词内容",
  "editor.textPlaceholder": "输入要反复使用的提示词",
  "editor.save": "保存",
  "editor.cancel": "取消",
  "empty.title": "还没有收藏的提示词",
  "empty.hint": "把反复使用的提示词存到这里，下次一键填回输入框。",
  "search.empty": "没有匹配的提示词",
  "count": "共 {count} 条",
  "fill": "填入输入框",
  "fill.unavailable": "当前会话没有可用的输入框",
  "copy": "复制",
  "copied": "已复制",
  "edit": "编辑",
  "delete": "删除",
  "delete.confirm": "确认删除",
  "delete.cancel": "取消删除",
  "list.label": "收藏的提示词"
} satisfies Record<string, string>

/** Key set of the namespace, taken from the Chinese source of truth. */
export type PromptFavoritesKey = keyof typeof zh

/** English dictionary, checked against the English keys. */
export const en = {
  "type.label": "Prompt favorites",
  "guide.title": "Prompt favorites",
  "guide.description": "Save the prompts you reuse and fill them back in",
  "search.label": "Search saved prompts",
  "search.placeholder": "Search title or text",
  "new": "New favorite",
  "editor.create": "New prompt",
  "editor.edit": "Edit prompt",
  "editor.title": "Title",
  "editor.titlePlaceholder": "Title; the first line when left blank",
  "editor.text": "Prompt",
  "editor.textPlaceholder": "Enter the prompt you reuse",
  "editor.save": "Save",
  "editor.cancel": "Cancel",
  "empty.title": "No saved prompts yet",
  "empty.hint": "Save a prompt you reuse here, then fill it back into the composer.",
  "search.empty": "No prompt matches the search",
  "count": "{count} saved",
  "fill": "Fill composer",
  "fill.unavailable": "This session has no composer to fill",
  "copy": "Copy",
  "copied": "Copied",
  "edit": "Edit",
  "delete": "Delete",
  "delete.confirm": "Delete",
  "delete.cancel": "Keep",
  "list.label": "Saved prompts"
} satisfies Record<PromptFavoritesKey, string>

/** Japanese dictionary, checked against the English keys. */
export const ja = {
  "type.label": "プロンプト集",
  "guide.title": "プロンプト集",
  "guide.description": "よく使うプロンプトを保存して入力欄に呼び出す",
  "search.label": "保存したプロンプトを検索",
  "search.placeholder": "タイトルまたは本文を検索",
  "new": "お気に入りを追加",
  "editor.create": "プロンプトを追加",
  "editor.edit": "プロンプトを編集",
  "editor.title": "タイトル",
  "editor.titlePlaceholder": "タイトル（空欄なら本文の1行目）",
  "editor.text": "プロンプト",
  "editor.textPlaceholder": "繰り返し使うプロンプトを入力",
  "editor.save": "保存",
  "editor.cancel": "キャンセル",
  "empty.title": "保存したプロンプトはまだありません",
  "empty.hint": "よく使うプロンプトを保存すると、次回から入力欄に呼び出せます。",
  "search.empty": "一致するプロンプトがありません",
  "count": "{count} 件",
  "fill": "入力欄に挿入",
  "fill.unavailable": "このセッションには入力欄がありません",
  "copy": "コピー",
  "copied": "コピーしました",
  "edit": "編集",
  "delete": "削除",
  "delete.confirm": "削除する",
  "delete.cancel": "やめる",
  "list.label": "保存したプロンプト"
} satisfies Record<keyof typeof en, string>

/** Spanish dictionary, checked against the English keys. */
export const es = {
  "type.label": "Favoritos de prompts",
  "guide.title": "Favoritos de prompts",
  "guide.description": "Guarda los prompts que reutilizas y vuelve a insertarlos",
  "search.label": "Buscar prompts guardados",
  "search.placeholder": "Buscar título o texto",
  "new": "Nuevo favorito",
  "editor.create": "Nuevo prompt",
  "editor.edit": "Editar prompt",
  "editor.title": "Título",
  "editor.titlePlaceholder": "Título; si está vacío, la primera línea",
  "editor.text": "Prompt",
  "editor.textPlaceholder": "Escribe el prompt que reutilizas",
  "editor.save": "Guardar",
  "editor.cancel": "Cancelar",
  "empty.title": "Aún no hay prompts guardados",
  "empty.hint": "Guarda aquí un prompt que reutilices y vuelve a insertarlo en el cuadro de texto.",
  "search.empty": "Ningún prompt coincide con la búsqueda",
  "count": "{count} guardados",
  "fill": "Insertar en el cuadro",
  "fill.unavailable": "Esta sesión no tiene cuadro de texto",
  "copy": "Copiar",
  "copied": "Copiado",
  "edit": "Editar",
  "delete": "Eliminar",
  "delete.confirm": "Eliminar",
  "delete.cancel": "Conservar",
  "list.label": "Prompts guardados"
} satisfies Record<keyof typeof en, string>

/** French dictionary, checked against the English keys. */
export const fr = {
  "type.label": "Favoris de prompts",
  "guide.title": "Favoris de prompts",
  "guide.description": "Enregistrez les prompts que vous réutilisez et réinsérez-les",
  "search.label": "Rechercher dans les prompts enregistrés",
  "search.placeholder": "Rechercher un titre ou un texte",
  "new": "Nouveau favori",
  "editor.create": "Nouveau prompt",
  "editor.edit": "Modifier le prompt",
  "editor.title": "Titre",
  "editor.titlePlaceholder": "Titre ; la première ligne si vide",
  "editor.text": "Prompt",
  "editor.textPlaceholder": "Saisissez le prompt que vous réutilisez",
  "editor.save": "Enregistrer",
  "editor.cancel": "Annuler",
  "empty.title": "Aucun prompt enregistré",
  "empty.hint": "Enregistrez ici un prompt que vous réutilisez, puis réinsérez-le dans le champ de saisie.",
  "search.empty": "Aucun prompt ne correspond à la recherche",
  "count": "{count} enregistrés",
  "fill": "Insérer dans le champ",
  "fill.unavailable": "Cette session n'a pas de champ de saisie",
  "copy": "Copier",
  "copied": "Copié",
  "edit": "Modifier",
  "delete": "Supprimer",
  "delete.confirm": "Supprimer",
  "delete.cancel": "Conserver",
  "list.label": "Prompts enregistrés"
} satisfies Record<keyof typeof en, string>

/** German dictionary, checked against the English keys. */
export const de = {
  "type.label": "Prompt-Favoriten",
  "guide.title": "Prompt-Favoriten",
  "guide.description": "Häufig genutzte Prompts speichern und wieder einfügen",
  "search.label": "Gespeicherte Prompts durchsuchen",
  "search.placeholder": "Titel oder Text durchsuchen",
  "new": "Neuer Favorit",
  "editor.create": "Neuer Prompt",
  "editor.edit": "Prompt bearbeiten",
  "editor.title": "Titel",
  "editor.titlePlaceholder": "Titel; bei Leerzeichen die erste Zeile",
  "editor.text": "Prompt",
  "editor.textPlaceholder": "Den wiederverwendeten Prompt eingeben",
  "editor.save": "Speichern",
  "editor.cancel": "Abbrechen",
  "empty.title": "Noch keine Prompts gespeichert",
  "empty.hint": "Speichere hier einen häufig genutzten Prompt und füge ihn später wieder ins Eingabefeld ein.",
  "search.empty": "Kein Prompt passt zur Suche",
  "count": "{count} gespeichert",
  "fill": "Ins Eingabefeld einfügen",
  "fill.unavailable": "Diese Sitzung hat kein Eingabefeld",
  "copy": "Kopieren",
  "copied": "Kopiert",
  "edit": "Bearbeiten",
  "delete": "Löschen",
  "delete.confirm": "Löschen",
  "delete.cancel": "Behalten",
  "list.label": "Gespeicherte Prompts"
} satisfies Record<keyof typeof en, string>

/** Russian dictionary, checked against the English keys. */
export const ru = {
  "type.label": "Избранные промпты",
  "guide.title": "Избранные промпты",
  "guide.description": "Сохраняйте часто используемые промпты и вставляйте их снова",
  "search.label": "Поиск сохранённых промптов",
  "search.placeholder": "Поиск по названию или тексту",
  "new": "Новый промпт",
  "editor.create": "Новый промпт",
  "editor.edit": "Изменить промпт",
  "editor.title": "Название",
  "editor.titlePlaceholder": "Название; если пусто — первая строка",
  "editor.text": "Промпт",
  "editor.textPlaceholder": "Введите промпт, который используете повторно",
  "editor.save": "Сохранить",
  "editor.cancel": "Отмена",
  "empty.title": "Сохранённых промптов пока нет",
  "empty.hint": "Сохраните здесь часто используемый промпт, чтобы вставить его в поле ввода позже.",
  "search.empty": "Ни один промпт не соответствует запросу",
  "count": "Сохранено: {count}",
  "fill": "Вставить в поле ввода",
  "fill.unavailable": "В этой сессии нет поля ввода",
  "copy": "Копировать",
  "copied": "Скопировано",
  "edit": "Изменить",
  "delete": "Удалить",
  "delete.confirm": "Удалить",
  "delete.cancel": "Оставить",
  "list.label": "Сохранённые промпты"
} satisfies Record<keyof typeof en, string>

/** Portuguese dictionary, checked against the English keys. */
export const pt = {
  "type.label": "Prompts favoritos",
  "guide.title": "Prompts favoritos",
  "guide.description": "Guarde os prompts que reutiliza e insira-os novamente",
  "search.label": "Pesquisar prompts guardados",
  "search.placeholder": "Pesquisar título ou texto",
  "new": "Novo favorito",
  "editor.create": "Novo prompt",
  "editor.edit": "Editar prompt",
  "editor.title": "Título",
  "editor.titlePlaceholder": "Título; a primeira linha quando vazio",
  "editor.text": "Prompt",
  "editor.textPlaceholder": "Escreva o prompt que reutiliza",
  "editor.save": "Guardar",
  "editor.cancel": "Cancelar",
  "empty.title": "Ainda não há prompts guardados",
  "empty.hint": "Guarde aqui um prompt que reutiliza e insira-o novamente na caixa de texto.",
  "search.empty": "Nenhum prompt corresponde à pesquisa",
  "count": "{count} guardados",
  "fill": "Inserir na caixa",
  "fill.unavailable": "Esta sessão não tem caixa de texto",
  "copy": "Copiar",
  "copied": "Copiado",
  "edit": "Editar",
  "delete": "Eliminar",
  "delete.confirm": "Eliminar",
  "delete.cancel": "Manter",
  "list.label": "Prompts guardados"
} satisfies Record<keyof typeof en, string>
