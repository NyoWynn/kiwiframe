// Web Worker para procesar imágenes
self.onmessage = function(e) {
  const { imageData, maxWidth, maxHeight, quality } = e.data
  
  try {
    // Convertir ArrayBuffer a Blob
    const blob = new Blob([imageData], { type: 'image/jpeg' })
    const imageUrl = URL.createObjectURL(blob)
    const img = new Image()
    
    img.onload = function() {
      // Calcular dimensiones manteniendo aspect ratio
      let width = img.width
      let height = img.height
      
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height)
        width = width * ratio
        height = height * ratio
      }
      
      // Crear canvas
      const canvas = new OffscreenCanvas(width, height)
      const ctx = canvas.getContext('2d')
      
      if (!ctx) {
        self.postMessage({ success: false, error: 'No se pudo obtener contexto del canvas' })
        URL.revokeObjectURL(imageUrl)
        return
      }
      
      // Dibujar imagen
      ctx.drawImage(img, 0, 0, width, height)
      
      // Convertir a blob
      canvas.convertToBlob({ type: 'image/jpeg', quality: quality || 0.9 }).then(blob => {
        // Convertir blob a ArrayBuffer para enviarlo
        blob.arrayBuffer().then(buffer => {
          self.postMessage({ 
            success: true, 
            buffer: buffer,
            width: width,
            height: height
          }, [buffer])
          URL.revokeObjectURL(imageUrl)
        })
      }).catch(err => {
        self.postMessage({ success: false, error: err.message })
        URL.revokeObjectURL(imageUrl)
      })
    }
    
    img.onerror = function() {
      self.postMessage({ success: false, error: 'Error al cargar la imagen' })
      URL.revokeObjectURL(imageUrl)
    }
    
    img.src = imageUrl
  } catch (error) {
    self.postMessage({ success: false, error: error.message })
  }
}
