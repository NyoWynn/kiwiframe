import { useState, useRef, useCallback } from 'react'
import ReactCrop from 'react-image-crop'
import 'react-image-crop/dist/ReactCrop.css'
import { imageProcessingWorker } from '../workers/imageProcessor'
import './ImageCropper.css'

function ImageCropper({ imageSrc, onCropComplete, onSearch, onReset, isSearching }) {
  const [crop, setCrop] = useState({ unit: '%', width: 100, height: 100, x: 0, y: 0 })
  const [completedCrop, setCompletedCrop] = useState(null)
  const imgRef = useRef(null)

  const onImageLoad = useCallback((e) => {
    // Inicializar con el tamaño completo
    setCrop({
      unit: '%',
      width: 100,
      height: 100,
      x: 0,
      y: 0,
    })
  }, [])

  const getCroppedImg = async (image, crop) => {
    if (!crop || !image) {
      return null
    }

    const scaleX = image.naturalWidth / image.width
    const scaleY = image.naturalHeight / image.height
    const pixelRatio = window.devicePixelRatio || 1

    const canvas = document.createElement('canvas')
    const scaledWidth = crop.width * scaleX
    const scaledHeight = crop.height * scaleY
    
    canvas.width = Math.floor(scaledWidth * pixelRatio)
    canvas.height = Math.floor(scaledHeight * pixelRatio)

    const ctx = canvas.getContext('2d')

    if (!ctx) {
      return null
    }

    ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0)
    ctx.imageSmoothingQuality = 'high'

    const cropX = crop.x * scaleX
    const cropY = crop.y * scaleY

    ctx.drawImage(
      image,
      cropX,
      cropY,
      scaledWidth,
      scaledHeight,
      0,
      0,
      scaledWidth,
      scaledHeight
    )

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          console.error('Canvas está vacío')
          return resolve(null)
        }
        resolve(blob)
      }, 'image/jpeg', 0.95)
    })
  }

  const handleCropComplete = useCallback(async () => {
    if (!imgRef.current || !completedCrop) {
      // Si no hay recorte, usar la imagen original
      const response = await fetch(imageSrc)
      const blob = await response.blob()
      onCropComplete(blob)
      onSearch(blob)
      return
    }

    try {
      const croppedBlob = await getCroppedImg(imgRef.current, completedCrop)
      if (croppedBlob) {
        // Procesar imagen (optimización opcional)
        try {
          const processedBlob = await imageProcessingWorker.processImage(croppedBlob, {
            maxWidth: 1920,
            maxHeight: 1080,
            quality: 0.9
          })
          onCropComplete(processedBlob)
          onSearch(processedBlob)
        } catch (processError) {
          // Si falla el procesamiento, usar la imagen recortada directamente
          console.warn('Error al procesar imagen, usando imagen recortada directamente:', processError)
          onCropComplete(croppedBlob)
          onSearch(croppedBlob)
        }
      }
    } catch (error) {
      console.error('Error al recortar imagen:', error)
      alert('Error al procesar la imagen. Intentando con la imagen completa...')
      const response = await fetch(imageSrc)
      const blob = await response.blob()
      onCropComplete(blob)
      onSearch(blob)
    }
  }, [completedCrop, imageSrc, onCropComplete, onSearch])

  const handleSearchWithoutCrop = useCallback(async () => {
    try {
      const response = await fetch(imageSrc)
      const blob = await response.blob()
      try {
        const processedBlob = await imageProcessingWorker.processImage(blob, {
          maxWidth: 1920,
          maxHeight: 1080,
          quality: 0.9
        })
        onCropComplete(processedBlob)
        onSearch(processedBlob)
      } catch (processError) {
        // Si falla el procesamiento, usar la imagen directamente
        console.warn('Error al procesar imagen, usando imagen directamente:', processError)
        onCropComplete(blob)
        onSearch(blob)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error al procesar la imagen')
    }
  }, [imageSrc, onCropComplete, onSearch])

  return (
    <div className="image-cropper">
      <div className="cropper-header">
        <button onClick={onReset} className="back-button">
          ← Volver
        </button>
        <h2>Recorta el área a buscar (opcional)</h2>
      </div>

      <div className="cropper-container">
        <div className="crop-wrapper">
          <ReactCrop
            crop={crop}
            onChange={(c) => setCrop(c)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={undefined}
            minWidth={50}
            minHeight={50}
          >
            <img
              ref={imgRef}
              alt="Imagen a buscar"
              src={imageSrc}
              onLoad={onImageLoad}
              style={{ maxWidth: '100%', maxHeight: '70vh', display: 'block' }}
            />
          </ReactCrop>
        </div>

        <div className="cropper-controls">
          <button
            onClick={handleCropComplete}
            disabled={isSearching}
            className="search-button"
          >
            {isSearching ? 'Buscando...' : '🔍 Buscar con recorte'}
          </button>
          <button
            onClick={handleSearchWithoutCrop}
            disabled={isSearching}
            className="search-button secondary"
          >
            {isSearching ? 'Buscando...' : '🔍 Buscar imagen completa'}
          </button>
        </div>

        <div className="cropper-info">
          <p>
            💡 <strong>Tip:</strong> Puedes recortar un área específica de la imagen para obtener
            mejores resultados. También puedes buscar directamente sin recortar.
          </p>
        </div>
      </div>
    </div>
  )
}

export default ImageCropper
