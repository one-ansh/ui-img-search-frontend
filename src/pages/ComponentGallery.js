import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, Grid as GridIcon, Loader, Trash2, Lock, Edit2 } from 'lucide-react';
import './ComponentGallery.css';

const ComponentGallery = () => {
  const [components, setComponents] = useState([]);
  const [filteredComponents, setFilteredComponents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedComponent, setSelectedComponent] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteError, setDeleteError] = useState('');
  const [componentToDelete, setComponentToDelete] = useState(null);
  
  // Edit component states
  const [showEditModal, setShowEditModal] = useState(false);
  const [componentToEdit, setComponentToEdit] = useState(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    type: '',
    description: ''
  });
  const [editError, setEditError] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  useEffect(() => {
    fetchComponents();
  }, []);

  useEffect(() => {
    if (searchTerm.trim() === '') {
      setFilteredComponents(components);
    } else {
      const filtered = components.filter(component =>
        component.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (component.metadata?.type && component.metadata.type.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (component.metadata?.description && component.metadata.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );
      setFilteredComponents(filtered);
    }
  }, [searchTerm, components]);

  const fetchComponents = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await axios.get('/api/components');
      if (response.data.success) {
        setComponents(response.data.components);
        setFilteredComponents(response.data.components);
      } else {
        setError('Failed to load components');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred while loading components');
      console.error('Fetch components error:', err);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (component) => {
    setSelectedComponent(component);
  };

  const closeModal = () => {
    setSelectedComponent(null);
  };

  const handleDeleteClick = (component, e) => {
    e.stopPropagation();
    setComponentToDelete(component);
    setShowDeleteConfirm(true);
    setDeletePassword('');
    setDeleteError('');
  };

  const handleDeleteConfirm = async () => {
    if (!deletePassword) {
      setDeleteError('Please enter password');
      return;
    }

    try {
      const response = await axios.delete('/api/delete-component', {
        data: {
          filename: componentToDelete.name,
          password: deletePassword
        }
      });

      if (response.data.success) {
        // Remove from components list
        setComponents(components.filter(c => c.name !== componentToDelete.name));
        setShowDeleteConfirm(false);
        setComponentToDelete(null);
        setDeletePassword('');
        
        // Show success message
        const deletedName = componentToDelete?.metadata?.name || componentToDelete?.name || 'Component';
        alert(`✓ ${deletedName} deleted successfully!`);
      }
    } catch (err) {
      setDeleteError(err.response?.data?.error || 'Failed to delete component');
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteConfirm(false);
    setComponentToDelete(null);
    setDeletePassword('');
    setDeleteError('');
  };

  const handleEditClick = (component, e) => {
    e.stopPropagation();
    setComponentToEdit(component);
    setEditFormData({
      name: component.metadata?.name || component.name,
      type: component.metadata?.type || '',
      description: component.metadata?.description || ''
    });
    setShowEditModal(true);
    setEditError('');
  };

  const handleEditInputChange = (e) => {
    const { name, value } = e.target;
    setEditFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    
    if (!editFormData.name.trim()) {
      setEditError('Component name is required');
      return;
    }

    setEditLoading(true);
    setEditError('');

    try {
      const response = await axios.put('/api/update-component', {
        old_filename: componentToEdit.name,
        name: editFormData.name,
        type: editFormData.type,
        description: editFormData.description
      });

      if (response.data.success) {
        // Refresh components list
        await fetchComponents();
        setShowEditModal(false);
        setComponentToEdit(null);
        
        // Show success message
        const updatedName = editFormData.name;
        alert(`✓ ${updatedName} updated successfully!`);
      }
    } catch (err) {
      setEditError(err.response?.data?.error || 'Failed to update component');
    } finally {
      setEditLoading(false);
    }
  };

  const handleEditCancel = () => {
    setShowEditModal(false);
    setComponentToEdit(null);
    setEditFormData({ name: '', type: '', description: '' });
    setEditError('');
  };

  return (
    <div className="component-gallery-page">
      <div className="page-container">
        <h1 className="page-title">Component Gallery</h1>
        <p className="page-subtitle">
          Browse and search through our collection of {components.length}+ UI components
        </p>

        <div className="search-bar-container">
          <div className="search-bar">
            <Search size={20} className="search-icon" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search components by name, type, or description..."
              className="search-input"
            />
          </div>
          <div className="results-count">
            <GridIcon size={18} />
            <span>{filteredComponents.length} components</span>
          </div>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {loading ? (
          <div className="loading-container">
            <Loader size={48} className="loading-spinner-icon" />
            <p>Loading components...</p>
          </div>
        ) : (
          <div className="components-grid">
            {filteredComponents.map((component) => (
              <div
                key={component.id}
                className="component-item"
                onClick={() => openModal(component)}
              >
                <div className="component-actions">
                  <button 
                    className="edit-btn"
                    onClick={(e) => handleEditClick(component, e)}
                    title="Edit component"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button 
                    className="delete-btn"
                    onClick={(e) => handleDeleteClick(component, e)}
                    title="Delete component"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
                <div className="component-image-container">
                  <img
                    src={`http://localhost:5000${component.image_url}`}
                    alt={component.name}
                    className="component-image"
                    loading="lazy"
                  />
                </div>
                <div className="component-info">
                  <h4 className="component-name">{component.name}</h4>
                  {component.metadata?.type && (
                    <span className="component-type">{component.metadata.type}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredComponents.length === 0 && (
          <div className="no-results">
            <GridIcon size={64} />
            <h3>No components found</h3>
            <p>Try adjusting your search terms</p>
          </div>
        )}

        {selectedComponent && (
          <div className="modal-overlay" onClick={closeModal}>
            <div className="modal-content modal-content-large" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={closeModal}>×</button>
              <div className="modal-body modal-body-large">
                <div className="modal-image-container modal-image-large">
                  <img
                    src={`http://localhost:5000${selectedComponent.image_url}`}
                    alt={selectedComponent.name}
                    className="modal-image"
                  />
                </div>
                <div className="modal-details">
                  <h2 className="modal-title">{selectedComponent.name}</h2>
                  {selectedComponent.metadata?.type && (
                    <div className="detail-row">
                      <span className="detail-label">Type:</span>
                      <span className="detail-value">{selectedComponent.metadata.type}</span>
                    </div>
                  )}
                  {selectedComponent.metadata?.description && (
                    <div className="detail-row">
                      <span className="detail-label">Description:</span>
                      <span className="detail-value">{selectedComponent.metadata.description}</span>
                    </div>
                  )}
                  {selectedComponent.metadata?.added_date && (
                    <div className="detail-row">
                      <span className="detail-label">Added:</span>
                      <span className="detail-value">
                        {new Date(selectedComponent.metadata.added_date).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {showDeleteConfirm && (
          <div className="modal-overlay" onClick={handleDeleteCancel}>
            <div className="modal-content delete-modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={handleDeleteCancel}>×</button>
              <div className="delete-modal-body">
                <div className="delete-icon-container">
                  <Lock size={48} />
                </div>
                <h2 className="delete-title">Delete Component</h2>
                <p className="delete-warning">
                  Are you sure you want to delete <strong>{componentToDelete?.name}</strong>?
                  This action cannot be undone.
                </p>
                <div className="password-input-group">
                  <label>Enter Password:</label>
                  <input
                    type="password"
                    value={deletePassword}
                    onChange={(e) => setDeletePassword(e.target.value)}
                    placeholder="Enter deletion password"
                    className="password-input"
                    autoFocus
                  />
                </div>
                {deleteError && (
                  <div className="delete-error">{deleteError}</div>
                )}
                <div className="delete-actions">
                  <button className="btn btn-secondary" onClick={handleDeleteCancel}>
                    Cancel
                  </button>
                  <button className="btn btn-danger" onClick={handleDeleteConfirm}>
                    <Trash2 size={18} />
                    Delete Component
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showEditModal && (
          <div className="modal-overlay" onClick={handleEditCancel}>
            <div className="modal-content edit-modal" onClick={(e) => e.stopPropagation()}>
              <button className="modal-close" onClick={handleEditCancel}>×</button>
              <div className="edit-modal-body">
                <div className="edit-icon-container">
                  <Edit2 size={48} />
                </div>
                <h2 className="edit-title">Edit Component</h2>
                <form onSubmit={handleEditSubmit}>
                  <div className="form-group">
                    <label>Component Name *</label>
                    <input
                      type="text"
                      name="name"
                      value={editFormData.name}
                      onChange={handleEditInputChange}
                      placeholder="Enter component name"
                      className="input-field"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>Type</label>
                    <select
                      name="type"
                      value={editFormData.type}
                      onChange={handleEditInputChange}
                      className="input-field"
                    >
                      <option value="">Select type</option>
                      <option value="Button">Button</option>
                      <option value="Input">Input</option>
                      <option value="Card">Card</option>
                      <option value="Modal">Modal</option>
                      <option value="Form">Form</option>
                      <option value="Navigation">Navigation</option>
                      <option value="Table">Table</option>
                      <option value="Icon">Icon</option>
                      <option value="Layout">Layout</option>
                      <option value="Static">Static</option>
                      <option value="Solid">Solid</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  
                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      name="description"
                      value={editFormData.description}
                      onChange={handleEditInputChange}
                      placeholder="Enter component description"
                      className="textarea-field"
                      rows="4"
                    />
                  </div>

                  {editError && (
                    <div className="error-message">{editError}</div>
                  )}

                  <div className="edit-actions">
                    <button 
                      type="button" 
                      className="btn btn-secondary" 
                      onClick={handleEditCancel}
                      disabled={editLoading}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="btn btn-primary"
                      disabled={editLoading}
                    >
                      {editLoading ? (
                        <>
                          <Loader size={18} className="loading-spinner" />
                          Updating...
                        </>
                      ) : (
                        <>
                          <Edit2 size={18} />
                          Update Component
                        </>
                      )}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComponentGallery;
