import { computed } from 'vue'
import { locale } from './useLocale'
import en from '../locales/en'
import ar from '../locales/ar'

type TranslationType = typeof en

type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends object ? DeepPartial<T[P]> : T[P]
}

type TranslationsType = {
  en: TranslationType
  ar: DeepPartial<TranslationType>
}

const translations: TranslationsType = {
  en,
  ar
}

export function useTranslation() {
  const t = (key: string, params?: Record<string, string>): string => {
    const keys = key.split('.')
    let value: unknown = translations[locale.value]
    
    for (const k of keys) {
      if (value && typeof value === 'object' && k in (value as Record<string, unknown>)) {
        value = (value as Record<string, unknown>)[k]
      } else {
        return key
      }
    }
    
    if (typeof value === 'string') {
      if (params) {
        return Object.entries(params).reduce((str, [key, val]) => {
          return str.replace(`{${key}}`, val)
        }, value)
      }
      return value
    }
    return key
  }

  const currentTranslations = computed(() => translations[locale.value])

  return {
    t,
    currentTranslations
  }
}