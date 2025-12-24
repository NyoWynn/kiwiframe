import { useState } from 'react'
import './SearchResults.css'

function SearchResults({ results, error }) {
  const [selectedResult, setSelectedResult] = useState(null)
  const [playingVideo, setPlayingVideo] = useState(null)

  if (error) {
    return (
      <div className="error-container">
        <div className="error-message-large">
          <span className="error-icon">⚠️</span>
          <h3>Error en la búsqueda</h3>
          <p>{error}</p>
        </div>
      </div>
    )
  }

  if (!results || !results.result || results.result.length === 0) {
    return (
      <div className="no-results">
        <div className="no-results-content">
          <span className="no-results-icon">😔</span>
          <h3>No se encontraron resultados</h3>
          <p>
            No pudimos encontrar una coincidencia para esta imagen. Intenta con
            otra imagen o recorta un área más específica.
          </p>
        </div>
      </div>
    )
  }

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  const similarityToPercentage = (similarity) => {
    return (similarity * 100).toFixed(1)
  }

  const handleVideoClick = (e, index, videoUrl) => {
    e.stopPropagation() // Evitar que se expanda/colapse la tarjeta
    setPlayingVideo(index) // Abrir modal de video
  }

  const handleDownloadVideo = async (e, videoUrl, animeTitle, episode) => {
    e.stopPropagation() // Evitar que se expanda/colapse la tarjeta
    
    try {
      // Limpiar nombre del archivo
      const cleanTitle = (animeTitle || 'anime')
        .replace(/[^\w\s-]/g, '')
        .replace(/\s+/g, '_')
        .substring(0, 50)
      
      const response = await fetch(videoUrl)
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${cleanTitle}_ep${episode || 'unknown'}.mp4`
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      document.body.removeChild(a)
    } catch (error) {
      console.error('Error al descargar video:', error)
      alert('Error al descargar el video. Por favor, intenta de nuevo.')
    }
  }

  const closeVideoModal = () => {
    setPlayingVideo(null)
  }

  return (
    <div className="search-results">
      <div className="results-grid">
        {results.result.map((item, index) => (
          <div
            key={index}
            className={`result-card ${selectedResult === index ? 'selected' : ''}`}
            onClick={() => setSelectedResult(selectedResult === index ? null : index)}
          >
            <div className="result-header">
              <div className="similarity-badge">
                {similarityToPercentage(item.similarity)}% coincidencia
              </div>
              <div className="episode-info">
                Episodio {item.episode || 'N/A'}
              </div>
            </div>

            <div className="result-video" onClick={(e) => handleVideoClick(e, index, item.video)}>
              <video
                src={item.video}
                muted
                loop
                playsInline
                preload="metadata"
                className="result-video-element"
                onMouseEnter={(e) => e.target.play()}
                onMouseLeave={(e) => {
                  e.target.pause()
                  e.target.currentTime = 0
                }}
              />
              <div className="video-overlay">
                <div className="play-icon">▶</div>
                <p>Click para reproducir</p>
              </div>
              <button
                className="download-video-button"
                onClick={(e) => handleDownloadVideo(
                  e,
                  item.video,
                  item.anilist?.title?.romaji || item.anilist?.title?.native,
                  item.episode
                )}
                title="Descargar video"
              >
                ⬇
              </button>
            </div>

            <div className="result-info">
              <h3 className="anime-title">
                {item.anilist?.title?.romaji || item.anilist?.title?.native || 'Título desconocido'}
              </h3>
              {item.anilist?.title?.english && (
                <p className="anime-title-english">{item.anilist.title.english}</p>
              )}
              <div className="result-metadata">
                <div className="metadata-item">
                  <span className="metadata-label">Momento:</span>
                  <span className="metadata-value">{formatTime(item.from)}</span>
                </div>
                <div className="metadata-item">
                  <span className="metadata-label">Duración:</span>
                  <span className="metadata-value">
                    {formatTime(item.to - item.from)}
                  </span>
                </div>
              </div>

              {item.anilist?.format && (
                <div className="anime-format">
                  <span className="format-badge">{item.anilist.format}</span>
                </div>
              )}
            </div>

            {selectedResult === index && (
              <div className="result-details">
                {item.anilist?.description && (
                  <div className="detail-section">
                    <h4>Descripción</h4>
                    <p
                      dangerouslySetInnerHTML={{
                        __html: item.anilist.description.replace(/\n/g, '<br />'),
                      }}
                    />
                  </div>
                )}
                {item.anilist?.genres && item.anilist.genres.length > 0 && (
                  <div className="detail-section">
                    <h4>Géneros</h4>
                    <div className="genres-list">
                      {item.anilist.genres.map((genre, idx) => (
                        <span key={idx} className="genre-tag">
                          {genre}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {item.anilist?.siteUrl && (
                  <a
                    href={item.anilist.siteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="anilist-link"
                  >
                    Ver en AniList →
                  </a>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Modal de video */}
      {playingVideo !== null && (
        <div className="video-modal" onClick={closeVideoModal}>
          <div className="video-modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="close-modal-button" onClick={closeVideoModal}>
              ×
            </button>
            <video
              src={results.result[playingVideo]?.video}
              controls
              autoPlay
              loop
              playsInline
              preload="auto"
              className="modal-video"
            />
            <div className="modal-video-info">
              <h3>
                {results.result[playingVideo]?.anilist?.title?.romaji ||
                  results.result[playingVideo]?.anilist?.title?.native ||
                  'Título desconocido'}
              </h3>
              <p>
                Episodio {results.result[playingVideo]?.episode || 'N/A'} -{' '}
                {formatTime(results.result[playingVideo]?.from || 0)}
              </p>
              <p className="video-quality-note">
                ⚠️ Nota: Los videos son clips cortos en baja calidad proporcionados por la API.
              </p>
              <button
                className="download-button-modal"
                onClick={(e) => handleDownloadVideo(
                  e,
                  results.result[playingVideo]?.video,
                  results.result[playingVideo]?.anilist?.title?.romaji ||
                    results.result[playingVideo]?.anilist?.title?.native,
                  results.result[playingVideo]?.episode
                )}
              >
                ⬇ Descargar Video
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="results-footer">
        <p>
          Resultados proporcionados por{' '}
          <a href="https://trace.moe" target="_blank" rel="noopener noreferrer">
            Trace.moe
          </a>
        </p>
      </div>
    </div>
  )
}

export default SearchResults
