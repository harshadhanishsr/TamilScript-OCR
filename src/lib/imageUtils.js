import imageCompression from 'browser-image-compression'

// Convert any file (including HEIC) to a canvas-renderable blob
async function fileToJpegBlob(file) {
  // For HEIC/HEIF files, browser-image-compression handles conversion internally
  // We force output to image/jpeg which forces it to re-encode
  const options = {
    maxSizeMB: 1.5,           // Keep well under Gemini's limit
    maxWidthOrHeight: 1600,   // Enough for OCR, not too large
    useWebWorker: true,
    fileType: 'image/jpeg',   // Force JPEG output — this converts HEIC too
    quality: 0.88,
  }

  try {
    const compressed = await imageCompression(file, options)
    return compressed
  } catch (err) {
    // If compression fails (some HEIC variants), try reading as data URL
    // and loading via an Image element — more compatible fallback
    return await heicFallback(file, options)
  }
}

// Fallback for stubborn HEIC files: use Image element + canvas
async function heicFallback(file, options) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      const img = new Image()
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const MAX = 1600
        let { width, height } = img
        if (width > MAX || height > MAX) {
          if (width > height) { height = Math.round(height * MAX / width); width = MAX }
          else { width = Math.round(width * MAX / height); height = MAX }
        }
        canvas.width = width
        canvas.height = height
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, width, height)
        canvas.toBlob(blob => {
          if (blob) resolve(blob)
          else reject(new Error('Canvas toBlob failed'))
        }, 'image/jpeg', 0.88)
      }
      img.onerror = () => reject(new Error('Could not decode image. Try converting to JPG first.'))
      img.src = e.target.result
    }
    reader.onerror = () => reject(new Error('Could not read file'))
    reader.readAsDataURL(file)
  })
}

// Apply image enhancement to improve OCR accuracy
function enhanceForOCR(canvas) {
  const ctx = canvas.getContext('2d')
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const data = imageData.data
  const len = data.length

  // 1) Grayscale
  for (let i = 0; i < len; i += 4) {
    const gray = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2])
    data[i] = data[i + 1] = data[i + 2] = gray
  }

  // 2) Contrast stretch — recovers faded ink
  let minVal = 255, maxVal = 0
  for (let i = 0; i < len; i += 4) {
    if (data[i] < minVal) minVal = data[i]
    if (data[i] > maxVal) maxVal = data[i]
  }
  const range = maxVal - minVal || 1
  for (let i = 0; i < len; i += 4) {
    const s = Math.round(((data[i] - minVal) / range) * 255)
    data[i] = data[i + 1] = data[i + 2] = s
  }

  // 3) Sharpen — makes handwriting edges crisper
  const width = canvas.width
  const height = canvas.height
  const src = new Uint8ClampedArray(data)
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = (y * width + x) * 4
      const c = src[idx]
      const t = src[((y - 1) * width + x) * 4]
      const b = src[((y + 1) * width + x) * 4]
      const l = src[(y * width + (x - 1)) * 4]
      const r = src[(y * width + (x + 1)) * 4]
      const v = Math.min(255, Math.max(0, 5 * c - t - b - l - r))
      data[idx] = data[idx + 1] = data[idx + 2] = v
    }
  }

  ctx.putImageData(imageData, 0, 0)
}

export async function preprocessImage(file) {
  // Step 1: Convert to JPEG (handles HEIC, PNG, WEBP, etc.)
  const jpegBlob = await fileToJpegBlob(file)

  // Step 2: Draw onto canvas
  const bitmap = await createImageBitmap(jpegBlob)
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const ctx = canvas.getContext('2d')
  ctx.drawImage(bitmap, 0, 0)
  bitmap.close()

  // Step 3: Enhance for OCR
  enhanceForOCR(canvas)

  // Step 4: Export as base64 JPEG
  // Use quality 0.85 — good quality but keeps size manageable for API
  const base64WithPrefix = canvas.toDataURL('image/jpeg', 0.85)
  const base64 = base64WithPrefix.split(',')[1]

  // Step 5: Safety check — warn if still large
  const estimatedKB = Math.round(base64.length * 0.75 / 1024)
  if (estimatedKB > 3500) {
    console.warn(`Image is ${estimatedKB}KB after processing — may be slow`)
  }

  return { base64, mimeType: 'image/jpeg' }
}