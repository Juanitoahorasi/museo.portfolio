// src/cdn.js
export function cdn(publicId, options = {}) {
  const cloud = import.meta.env.VITE_CLOUDINARY_CLOUD
  const { w = 1600, q = 'auto', f = 'auto' } = options

  return `https://res.cloudinary.com/${cloud}/image/upload/f_${f},q_${q},w_${w}/${publicId}`
}
