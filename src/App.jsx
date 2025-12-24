import { useState, useEffect, useCallback } from 'react'
import ImageUploader from './components/ImageUploader'
import ImageCropper from './components/ImageCropper'
import SearchResults from './components/SearchResults'
import Footer from './components/Footer'
import './App.css'

function App() {
  const [imageSrc, setImageSrc] = useState(null)
  const [croppedImage, setCroppedImage] = useState(null)
  const [searchResults, setSearchResults] = useState(null)
  const [isSearching, setIsSearching] = useState(false)
  const [error, setError] = useState(null)

  const handleImageUpload = useCallback((src) => {
    setImageSrc(src)
    setCroppedImage(null)
    setSearchResults(null)
    setError(null)
  }, [])

  // Manejar pegado desde portapapeles (Ctrl+V)
  useEffect(() => {
    const handlePaste = async (e) => {
      // Solo procesar si no hay imagen cargada y el usuario no está escribiendo en un input
      if (imageSrc || e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') {
        return
      }

      const items = e.clipboardData?.items
      if (!items) return

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf('image') !== -1) {
          e.preventDefault()
          const blob = items[i].getAsFile()
          const reader = new FileReader()
          reader.onload = (event) => {
            handleImageUpload(event.target.result)
          }
          reader.readAsDataURL(blob)
          break
        }
      }
    }

    window.addEventListener('paste', handlePaste)
    return () => {
      window.removeEventListener('paste', handlePaste)
    }
  }, [imageSrc, handleImageUpload])

  const handleCropComplete = (croppedBlob) => {
    setCroppedImage(croppedBlob)
  }

  const handleSearch = async (imageBlob) => {
    setIsSearching(true)
    setError(null)
    setSearchResults(null)
    setCroppedImage(imageBlob)

    try {
      const formData = new FormData()
      formData.append('image', imageBlob, 'image.jpg')

      const response = await fetch('https://api.trace.moe/search?anilistInfo', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        throw new Error('Error en la búsqueda. Por favor, intenta de nuevo.')
      }

      const data = await response.json()
      setSearchResults(data)
    } catch (err) {
      setError(err.message || 'Ocurrió un error al buscar la imagen')
      console.error('Error en búsqueda:', err)
    } finally {
      setIsSearching(false)
    }
  }

  const handleReset = () => {
    setImageSrc(null)
    setCroppedImage(null)
    setSearchResults(null)
    setError(null)
  }

  return (
    <div className="app">
      <header className="app-header">
        <div className="header-content">
          <div className="logo-container">
            <span className="kiwi-icon">🥝</span>
            <h1 className="app-title">KIWIFRAME</h1>
          </div>
        </div>
      </header>

      <main className="app-main">
        {!imageSrc ? (
          <ImageUploader onImageUpload={handleImageUpload} />
        ) : croppedImage || searchResults || error ? (
          <div className="results-container">
            <div className="results-header">
              <button onClick={handleReset} className="reset-button">
                ← Nueva Búsqueda
              </button>
              <h2>Resultados de la Búsqueda</h2>
            </div>
            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
            {isSearching ? (
              <div className="loading-container">
                <div className="spinner"></div>
                <p>Buscando en millones de frames...</p>
              </div>
            ) : (
              <SearchResults results={searchResults} error={error} />
            )}
          </div>
        ) : (
          <ImageCropper
            imageSrc={imageSrc}
            onCropComplete={handleCropComplete}
            onSearch={handleSearch}
            onReset={handleReset}
            isSearching={isSearching}
          />
        )}
      </main>
      <Footer />
    </div>
  )
}

export default App
