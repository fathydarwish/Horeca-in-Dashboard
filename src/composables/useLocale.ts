import { ref, watch } from 'vue'

type Locale = 'en' | 'ar'

const saved = typeof window !== 'undefined' ? (localStorage.getItem('locale') as Locale | null) : null
const locale = ref<Locale>(saved || 'en')

function applyDir(l: Locale) {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = l === 'ar' ? 'ar' : 'en'
    document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr'
  }
}

applyDir(locale.value)

watch(locale, (val) => {
  try {
    localStorage.setItem('locale', val)
  } catch {}
  applyDir(val)
})

export function useLocale() {
  const toggleLocale = () => {
    locale.value = locale.value === 'en' ? 'ar' : 'en'
  }

  return { locale, toggleLocale }
}

export { locale }
