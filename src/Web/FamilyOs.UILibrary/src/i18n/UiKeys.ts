import { key, type TranslationKey } from '@familyos/i18n'

/**
 * Translation keys owned by @familyos/ui-library.
 *
 * Mirrors the backend pattern where each BC declares its own `*Errors` /
 * `*Translations` static class. Apps that mount the lib should register
 * `uiLibraryTranslations` on their I18nProvider so default strings resolve.
 */
export const UiKeys = {
  modal: {
    close: key('Ui.Modal.Close'),
  },
  dataTable: {
    search: key('Ui.DataTable.SearchPlaceholder'),
    filter: key('Ui.DataTable.Filter'),
    records: key('Ui.DataTable.Records'),
    selectAllRows: key('Ui.DataTable.SelectAllRows'),
    selectRow: key('Ui.DataTable.SelectRow'),
    pagination: key('Ui.DataTable.Pagination'),
    previousPage: key('Ui.DataTable.PreviousPage'),
    nextPage: key('Ui.DataTable.NextPage'),
    page: key('Ui.DataTable.Page'),
    emptyMessage: key('Ui.DataTable.EmptyMessage'),
    loading: key('Ui.DataTable.Loading'),
  },
  appShell: {
    skipToContent: key('Ui.AppShell.SkipToContent'),
  },
  theme: {
    light: key('Ui.Theme.Light'),
    dark: key('Ui.Theme.Dark'),
    system: key('Ui.Theme.System'),
  },
  locale: {
    switcherLabel: key('Ui.Locale.SwitcherLabel'),
  },
  search: {
    placeholder: key('Ui.Search.Placeholder'),
    submit: key('Ui.Search.Submit'),
    label: key('Ui.Search.Label'),
  },
} as const

/** Type alias to expose to consumers (e.g. for typed wrappers). */
export type UiKey = TranslationKey
