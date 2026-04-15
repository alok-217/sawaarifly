import { useTranslation } from 'react-i18next'
import i18n, { type SupportedLanguage } from '../i18n'

// Derive key type from the English translation file for autocomplete
import type en from '../../../../shared/i18n/en.json'
export type TranslationKey = keyof typeof en

/**
 * Project-specific wrapper around react-i18next's useTranslation.
 *
 * Usage:
 *   const { t, language, setLanguage } = useAppTranslation()
 *   <Text>{t('btn_book_now')}</Text>
 */
export function useAppTranslation() {
  const { t, i18n: i18nInstance } = useTranslation()

  function setLanguage(lang: SupportedLanguage) {
    i18nInstance.changeLanguage(lang)
  }

  return {
    t: (key: TranslationKey) => t(key),
    language: i18nInstance.language as SupportedLanguage,
    setLanguage,
    isRTL: false, // All three supported languages are LTR
  }
}
