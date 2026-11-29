import { shallowRef } from 'vue'

// State notifikasi dibagikan antara halaman Public dan PublicLayout.
const toast = shallowRef(null)
let sequence = 0
function showToast({ title, description = '', href = '', linkLabel = '', type = 'success' }) {
  toast.value = { id: ++sequence, title, description, href, linkLabel, type }
}
function closeToast() { toast.value = null }
export function usePublicToast() { return { toast, showToast, closeToast } }
