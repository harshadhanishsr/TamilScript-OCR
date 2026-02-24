// Tamil to English transliteration map (fallback for display)
export function isTamilScript(str) {
  if (!str) return false
  return /[\u0B80-\u0BFF]/.test(str)
}

export function hasQuestionMarks(str) {
  return str && str.includes('?')
}

export function needsReview(contact) {
  return (
    contact.confidence === 'low' ||
    contact.confidence === 'fragment' ||
    !contact.phone_primary ||
    hasQuestionMarks(contact.tamil_name) ||
    hasQuestionMarks(contact.phone_primary)
  )
}
