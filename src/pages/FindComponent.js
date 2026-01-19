import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Upload, Search, X, Sparkles } from 'lucide-react';
import { API_BASE_URL, STATIC_BASE_URL } from '../api/config';
import './FindComponent.css';

const FindComponent = () => {
  const navigate = useNavigate();
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const [selectedResult, setSelectedResult] = useState(null);
  const [visibleCount, setVisibleCount] = useState(5); // Show 5 results initially

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file');
      return;
    }

    setSelectedImage(file);
    setError('');

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreviewUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const clearImage = () => {
    setSelectedImage(null);
    setPreviewUrl(null);
    setResults([]);
    setError('');
    setVisibleCount(5); // Reset visible count
  };

  const searchSimilar = async () => {
    if (!selectedImage) {
      setError('Please select an image first');
      return;
    }

    setLoading(true);
    setError('');

    const formData = new FormData();
    formData.append('image', selectedImage);
    formData.append('top_k', '10');

    try {
      const response = await axios.post(`${API_BASE_URL}/search-similar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setResults(response.data.results);
        setVisibleCount(5); // Reset to show first 5 on new search
      } else {
        setError('Failed to search for similar components');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while searching');
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  };

  const openResultModal = (result) => {
    setSelectedResult(result);
  };

  const closeResultModal = () => {
    setSelectedResult(null);
  };

  return (
    <div className="find-component-page">
      <div className="page-container">
        <h1 className="page-title">Find Similar Components</h1>
        <p className="page-subtitle">
          Upload a component image to find visually similar components from our database
        </p>

        <div className="search-section">
          <div className="upload-section">
            {!previewUrl ? (
              <div
                className={`upload-area ${dragOver ? 'drag-over' : ''}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onClick={() => document.getElementById('file-input').click()}
              >
                <Upload size={48} className="upload-icon" />
                <h3>Drop your image here or click to browse</h3>
                <p>Supports: PNG, JPG, JPEG, WEBP</p>
                <input
                  id="file-input"
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  style={{ display: 'none' }}
                />
              </div>
            ) : (
              <div className="preview-container">
                <div className="preview-header">
                  <h3>Uploaded Image</h3>
                  <button onClick={clearImage} className="clear-btn">
                    <X size={20} />
                  </button>
                </div>
                <img src={previewUrl} alt="Preview" className="preview-image" />
                <button onClick={searchSimilar} className="btn btn-primary search-btn" disabled={loading}>
                  {loading ? (
                    <>
                      <span className="loading-spinner"></span>
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search size={20} />
                      Find Similar Components
                    </>
                  )}
                </button>
              </div>
            )}
          </div>

          {error && (
            <div className="error-message">
              {error}
            </div>
          )}
        </div>

        {results.length > 0 && (
          <div className="results-section">
            <h2 className="results-title">
              Showing {Math.min(visibleCount, results.length)} of {results.length} Similar Components
            </h2>
            <div className="results-grid">
              {results.slice(0, visibleCount).map((result, index) => (
                <div key={index} className="result-card" onClick={() => openResultModal(result)}>
                  <div className="result-rank">#{result.rank}</div>
                  <img
                    src={`${STATIC_BASE_URL}${result.image_url}`}
                    alt={result.name}
                    className="result-image"
                  />
                  <div className="result-info">
                    <h4 className="result-name">{result.name}</h4>
                    <div className="result-score">
                      <span className="score-label">Similarity:</span>
                      <span className="score-value">{(result.score * 100).toFixed(1)}%</span>
                    </div>
                    {result.metadata && result.metadata.type && (
                      <div className="result-type">{result.metadata.type}</div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Show More Button */}
            {visibleCount < results.length && (
              <div className="show-more-container">
                <button
                  className="btn btn-secondary show-more-btn"
                  onClick={() => setVisibleCount(prev => prev + 5)}
                >
                  Show More ({results.length - visibleCount} remaining)
                </button>
              </div>
            )}

            {/* Try AI Search Link */}
            <div className="try-ai-search-container">
              <div className="try-ai-divider">
                <span>Didn't find what you're looking for?</span>
              </div>
              <button
                className="btn btn-ai try-ai-btn"
                onClick={() => navigate('/ai-finder', { state: { image: selectedImage } })}
              >
                <Sparkles size={18} />
                Try AI Search
              </button>
            </div>
          </div>
        )}

        {/* Modal for viewing result image */}
        {selectedResult && (
          <div className="modal-overlay" onClick={closeResultModal}>
            <div className="modal-content modal-content-large" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={closeResultModal}>
                <X size={24} />
              </button>
              <div className="modal-body modal-body-large">
                <div className="modal-image-large">
                  <img
                    src={`${STATIC_BASE_URL}${selectedResult.image_url}`}
                    alt={selectedResult.name}
                    className="modal-image"
                  />
                </div>
                <div className="modal-info">
                  <h2>{selectedResult.name}</h2>

                  <div className="info-section">
                    <h3>Similarity Score</h3>
                    <div className="similarity-badge">
                      {(selectedResult.score * 100).toFixed(1)}%
                    </div>
                  </div>

                  <div className="info-section">
                    <h3>Rank</h3>
                    <p>#{selectedResult.rank} out of {results.length}</p>
                  </div>

                  {selectedResult.metadata && selectedResult.metadata.type && (
                    <div className="info-section">
                      <h3>Component Type</h3>
                      <p className="component-type-badge">{selectedResult.metadata.type}</p>
                    </div>
                  )}

                  {selectedResult.metadata && selectedResult.metadata.description && (
                    <div className="info-section">
                      <h3>Description</h3>
                      <p>{selectedResult.metadata.description}</p>
                    </div>
                  )}

                  {selectedResult.metadata && selectedResult.metadata.added_date && (
                    <div className="info-section">
                      <h3>Added Date</h3>
                      <p>{new Date(selectedResult.metadata.added_date).toLocaleDateString()}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default FindComponent;
