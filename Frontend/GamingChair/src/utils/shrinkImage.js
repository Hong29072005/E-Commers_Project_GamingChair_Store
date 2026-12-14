export const MAX_UPLOAD = 2 * 1024 * 1024 // Laravel accepts images up to 2 MB

// Camera photos are often 5-10 MB. Shrink big JPG/PNG/WEBP photos in the browser before upload.
export async function shrinkImage(file, maxSide = 1600) {
  if (file.size <= 1.5 * 1024 * 1024 || !/^image\/(jpeg|png|webp)$/.test(file.type)) return file
  const bmp = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bmp.width, bmp.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bmp.width * scale)
  canvas.height = Math.round(bmp.height * scale)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#fff'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height)
  let blob
  for (const q of [0.85, 0.75, 0.6, 0.5]) {
    blob = await new Promise((r) => canvas.toBlob(r, 'image/jpeg', q))
    if (blob && blob.size <= 1.5 * 1024 * 1024) break
  }
  return blob ? new File([blob], file.name.replace(/\.\w+$/, '') + '.jpg', { type: 'image/jpeg' }) : file
}
