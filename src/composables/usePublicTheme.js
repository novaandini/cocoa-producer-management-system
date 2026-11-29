import { ref, onMounted, onUnmounted } from 'vue'

// Satu state tema untuk semua komponen public; preferensi tetap setelah reload.
const KEY = 'kakao_public_theme'
function readTheme() {
  try { return localStorage.getItem(KEY) === 'dark' } catch { return false }
}
const isDark = ref(readTheme())
let themeTimer
export function usePublicTheme() {
  function syncTheme(event) {
    if (event.type === 'pageshow' || event.key === KEY || event.key === null) isDark.value = readTheme()
  }
  function toggleTheme() {
    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.documentElement.classList.add('kakao-theme-switching')
      clearTimeout(themeTimer)
      themeTimer = setTimeout(() => document.documentElement.classList.remove('kakao-theme-switching'), 320)
    }
    isDark.value = !isDark.value
    try { localStorage.setItem(KEY, isDark.value ? 'dark' : 'light') } catch { /* Tetap berfungsi pada halaman ini. */ }
  }
  onMounted(() => {
    isDark.value = readTheme()
    window.addEventListener('storage', syncTheme)
    window.addEventListener('pageshow', syncTheme)
  })
  onUnmounted(() => {
    window.removeEventListener('storage', syncTheme)
    window.removeEventListener('pageshow', syncTheme)
  })
  return { isDark, toggleTheme }
}
