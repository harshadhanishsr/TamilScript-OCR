export function normalizePhone(raw) {
  if (!raw) return null
  let digits = String(raw).replace(/\D/g, '')
  if (digits.startsWith('0091')) digits = digits.slice(4)
  if (digits.startsWith('91') && digits.length === 12) digits = digits.slice(2)
  if (digits.startsWith('0') && digits.length === 11) digits = digits.slice(1)
  if (digits.length === 0) return null
  return digits
}

export function formatPhoneDisplay(digits) {
  if (!digits) return '—'
  if (digits.length === 10) return `${digits.slice(0, 5)} ${digits.slice(5)}`
  return digits
}

export function isValidIndianNumber(digits) {
  if (!digits) return false
  return /^[6-9]\d{9}$/.test(digits) || /^0\d{2,4}\d{6,8}$/.test(digits)
}
