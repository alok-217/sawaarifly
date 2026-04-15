import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import en  from '../../../../../shared/i18n/en.json'
import hi  from '../../../../../shared/i18n/hi.json'
import hng from '../../../../../shared/i18n/hng.json'

export type SupportedLanguage = 'en' | 'hi' | 'hng'

export const DEFAULT_LANGUAGE: SupportedLanguage = 'hi'

const resources = {
  en:  { translation: en },
  hi:  { translation: hi },
  hng: { translation: hng },
} as const

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng:           DEFAULT_LANGUAGE,
    fallbackLng:   'en',
    interpolation: {
      escapeValue: false, // React handles XSS
    },
    compatibilityJSON: 'v4',
  })

export default i18n
