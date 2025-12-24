// Procesador de imágenes con soporte para Web Workers
// Usa procesamiento directo por defecto (más compatible)
class ImageProcessor {
  async processImage(imageBlob, options = {}) {
    // Usar procesamiento directo que es más compatible
    return processImageDirectly(imageBlob, options)
  }
}

// Instancia singleton del procesador
export const imageProcessingWorker = new ImageProcessor()

// Fallback: procesamiento directo si los workers no están disponibles
export async function processImageDirectly(imageBlob, options = {}) {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    quality = 0.9,
  } = options

  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(imageBlob)

    img.onload = () => {
      let width = img.width
      let height = img.height

      // Redimensionar si es necesario
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height)
        width = width * ratio
        height = height * ratio
      }

      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')

      if (!ctx) {
        URL.revokeObjectURL(url)
        reject(new Error('No se pudo obtener contexto del canvas'))
        return
      }

      ctx.drawImage(img, 0, 0, width, height)

      canvas.toBlob(
        (blob) => {
          URL.revokeObjectURL(url)
          if (blob) {
            resolve(blob)
          } else {
            reject(new Error('Error al convertir imagen'))
          }
        },
        'image/jpeg',
        quality
      )
    }

    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Error al cargar la imagen'))
    }

    img.src = url
  })
}
