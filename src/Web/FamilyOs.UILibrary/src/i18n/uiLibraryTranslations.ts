import type { TranslationRegistration } from '@familyos/i18n'
import { UiKeys } from './UiKeys'

/**
 * Default translations for @familyos/ui-library strings.
 *
 * Mirrors backend `<Bc>Translations.Register` static methods.
 * Apps install this on their I18nProvider:
 *
 *   <I18nProvider registrations={[uiLibraryTranslations, pveWebTranslations]}>
 */
export const uiLibraryTranslations: TranslationRegistration = (builder) => {
  builder
    .forKey(UiKeys.modal.close)
      .fr('Fermer la boîte de dialogue')
      .en('Close dialog')

    .forKey(UiKeys.dataTable.search)
      .fr('Rechercher…')
      .en('Search…')
    .forKey(UiKeys.dataTable.filter)
      .fr('Filtrer')
      .en('Filter')
    .forKey(UiKeys.dataTable.records)
      .fr('{count} enregistrements')
      .en('{count} records')
    .forKey(UiKeys.dataTable.selectAllRows)
      .fr('Tout sélectionner')
      .en('Select all rows')
    .forKey(UiKeys.dataTable.selectRow)
      .fr('Sélectionner la ligne {id}')
      .en('Select row {id}')
    .forKey(UiKeys.dataTable.pagination)
      .fr('Pagination')
      .en('Pagination')
    .forKey(UiKeys.dataTable.previousPage)
      .fr('Page précédente')
      .en('Previous page')
    .forKey(UiKeys.dataTable.nextPage)
      .fr('Page suivante')
      .en('Next page')
    .forKey(UiKeys.dataTable.page)
      .fr('Page {n}')
      .en('Page {n}')
    .forKey(UiKeys.dataTable.emptyMessage)
      .fr('Aucun résultat')
      .en('No records found')
    .forKey(UiKeys.dataTable.loading)
      .fr('Chargement…')
      .en('Loading…')

    .forKey(UiKeys.appShell.skipToContent)
      .fr('Aller au contenu principal')
      .en('Skip to content')

    .forKey(UiKeys.theme.light)
      .fr('Thème clair')
      .en('Light theme')
    .forKey(UiKeys.theme.dark)
      .fr('Thème sombre')
      .en('Dark theme')
    .forKey(UiKeys.theme.system)
      .fr('Thème système')
      .en('System theme')

    .forKey(UiKeys.locale.switcherLabel)
      .fr('Langue')
      .en('Language')

    .forKey(UiKeys.search.placeholder)
      .fr('Rechercher…')
      .en('Search…')
    .forKey(UiKeys.search.submit)
      .fr('Rechercher')
      .en('Search')
    .forKey(UiKeys.search.label)
      .fr('Recherche')
      .en('Search')
}
