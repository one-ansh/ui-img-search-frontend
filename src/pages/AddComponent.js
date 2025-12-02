import React, { useState } from 'react';
import axios from 'axios';
import { Upload, Plus, X, CheckCircle } from 'lucide-react';
import { API_BASE_URL,STATIC_BASE_URL } from '../api/config';
import './AddComponent.css';

const AddComponent = () => {
  const [selectedImage, setSelectedImage] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    type: '',
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [dragOver, setDragOver] = useState(false);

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
    setSuccess(false);
    
    // Auto-fill name from filename
    if (!formData.name) {
      const fileName = file.name.replace(/\.[^/.]+$/, ''); // Remove extension
      setFormData(prev => ({ ...prev, name: fileName }));
    }
    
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const clearForm = () => {
    setSelectedImage(null);
    setPreviewUrl(null);
    setFormData({ name: '', type: '', description: '' });
    setError('');
    setSuccess(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!selectedImage) {
      setError('Please select an image');
      return;
    }

    if (!formData.name.trim()) {
      setError('Please enter a component name');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    const submitData = new FormData();
    submitData.append('image', selectedImage);
    submitData.append('name', formData.name);
    submitData.append('type', formData.type);
    submitData.append('description', formData.description);

    try {
      const response = await axios.post(`${API_BASE_URL}/add-component`, submitData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          clearForm();
        }, 3000);
      } else {
        setError(response.data.message || 'Failed to add component');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while adding component');
      console.error('Add component error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-component-page">
      <div className="page-container">
        <h1 className="page-title">Add New Component</h1>
        <p className="page-subtitle">
          Upload a new component image to expand our database and automatically update embeddings
        </p>

        <div className="add-component-container">
          <form onSubmit={handleSubmit} className="add-component-form">
            <div className="form-section">
              <h3 className="section-title">Component Image</h3>
              {!previewUrl ? (
                <div
                  className={`upload-area ${dragOver ? 'drag-over' : ''}`}
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onClick={() => document.getElementById('file-input').click()}
                >
                  <Upload size={48} className="upload-icon" />
                  <h3>Drop your component image here or click to browse</h3>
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
                <div className="preview-box">
                  <button type="button" onClick={clearForm} className="clear-btn">
                    <X size={20} />
                  </button>
                  <img src={previewUrl} alt="Preview" className="preview-image" />
                </div>
              )}
            </div>

            <div className="form-section">
              <h3 className="section-title">Component Details</h3>
              
              <div className="form-group">
                <label htmlFor="name">Component Name *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g., Primary Button"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="type">Component Type</label>
                <input
                  type="text"
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleInputChange}
                  className="input-field"
                  placeholder="e.g., Button, Modal, Card, etc."
                />
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="textarea-field"
                  placeholder="Describe the component's purpose and usage..."
                  rows="4"
                />
              </div>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}

            {success && (
              <div className="success-message">
                <CheckCircle size={20} />
                <span>Component added successfully! Embeddings have been updated.</span>
              </div>
            )}

            <button type="submit" className="btn btn-primary submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="loading-spinner"></span>
                  Adding Component & Updating Embeddings...
                </>
              ) : (
                <>
                  <Plus size={20} />
                  Add Component
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddComponent;
