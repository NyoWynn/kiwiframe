import { useState, useRef } from 'react'
import './ImageUploader.css'

function ImageUploader({ onImageUpload }) {
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef(null)

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0])
    }
  }

  const handleFileInput = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0])
    }
  }

  const handleFile = (file) => {
    if (!file.type.startsWith('image/')) {
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      onImageUpload(e.target.result)
    }
    reader.readAsDataURL(file)
  }

  return (
    <div className="image-uploader">
      <div
        className={`drop-zone ${dragActive ? 'drag-active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
      >
        <div className="drop-zone-content">
          <div className="paste-hint">
            <span className="keyboard-shortcut">Ctrl</span>
            <span className="plus">+</span>
            <span className="keyboard-shortcut">V</span>
            <span className="hint-text">para pegar desde portapapeles</span>
          </div>
          <div className="or-divider">
            <span>o</span>
          </div>
          <div className="action-hint">
            Arrastra y suelta una imagen aquí
          </div>
          <div className="click-hint">
            o haz clic para seleccionar
          </div>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileInput}
          style={{ display: 'none' }}
        />
      </div>
      <div className="uploader-description">
        <p>
          Buscador inverso de imágenes de anime. Sube un screenshot o frame y encuentra el anime, 
          capítulo y momento exacto de la escena.
        </p>
      </div>
    </div>
  )
}

export default ImageUploader
