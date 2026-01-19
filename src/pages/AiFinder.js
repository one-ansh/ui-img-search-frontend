import React, { useState, useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import axios from 'axios';
import { Upload, Search, X, Lock, Sparkles, AlertCircle, CheckCircle } from 'lucide-react';
import { API_BASE_URL, STATIC_BASE_URL } from '../api/config';
import './AiFinder.css';

const AiFinder = () => {
    const location = useLocation();
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [password, setPassword] = useState('');
    const [passwordError, setPasswordError] = useState('');

    const [selectedImage, setSelectedImage] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [dragOver, setDragOver] = useState(false);
    const [aiStatus, setAiStatus] = useState(null);

    // Check if image was passed from FindComponent
    useEffect(() => {
        if (location.state?.image) {
            processFile(location.state.image);
        }
    }, [location.state]);

    // Check AI service status
    useEffect(() => {
        if (isAuthenticated) {
            checkAiStatus();
        }
    }, [isAuthenticated]);

    const checkAiStatus = async () => {
        try {
            const response = await axios.get(`${API_BASE_URL}/ai-status`);
            setAiStatus(response.data);
        } catch (err) {
            console.error('Failed to check AI status:', err);
        }
    };

    const handlePasswordSubmit = (e) => {
        e.preventDefault();
        // Password is validated on backend, but we store it for API calls
        if (password.trim()) {
            setIsAuthenticated(true);
            setPasswordError('');
        } else {
            setPasswordError('Please enter a password');
        }
    };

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
        setResult(null);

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
        setResult(null);
        setError('');
    };

    const searchWithAI = async () => {
        if (!selectedImage) {
            setError('Please select an image first');
            return;
        }

        setLoading(true);
        setError('');
        setResult(null);

        const formData = new FormData();
        formData.append('image', selectedImage);

        try {
            const response = await axios.post(`${API_BASE_URL}/ai-search-similar`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'X-AI-Password': password,
                },
            });

            if (response.data.success) {
                setResult(response.data);
            } else {
                setError(response.data.error || 'AI search failed');
            }
        } catch (err) {
            if (err.response?.status === 401) {
                setIsAuthenticated(false);
                setPasswordError('Invalid password. Please try again.');
            } else {
                setError(err.response?.data?.error || 'An error occurred during AI search');
            }
            console.error('AI Search error:', err);
        } finally {
            setLoading(false);
        }
    };

    // Password Gate
    if (!isAuthenticated) {
        return (
            <div className="ai-finder-page">
                <div className="password-gate">
                    <div className="password-card">
                        <div className="password-icon">
                            <Lock size={48} />
                        </div>
                        <h2>AI Component Finder</h2>
                        <p>This feature requires authentication</p>

                        <form onSubmit={handlePasswordSubmit} className="password-form">
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter password"
                                className="password-input"
                                autoFocus
                            />
                            {passwordError && (
                                <div className="password-error">
                                    <AlertCircle size={16} />
                                    {passwordError}
                                </div>
                            )}
                            <button type="submit" className="btn btn-primary password-submit">
                                <Lock size={18} />
                                Unlock
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="ai-finder-page">
            <div className="page-container">
                <div className="ai-header">
                    <Sparkles className="ai-icon" size={32} />
                    <h1 className="page-title">AI Component Finder</h1>
                </div>
                <p className="page-subtitle">
                    Powered by advanced AI vision models for accurate component matching
                </p>

                {/* AI Status Banner */}
                {aiStatus && (
                    <div className={`ai-status-banner ${aiStatus.ready ? 'ready' : 'not-ready'}`}>
                        <div className="status-info">
                            <span className="status-label">
                                {aiStatus.ready ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                                {aiStatus.ready ? 'AI Ready' : 'AI Not Ready'}
                            </span>
                            <span className="status-detail">
                                {aiStatus.available_providers?.length > 0
                                    ? `Providers: ${aiStatus.available_providers.join(', ')}`
                                    : 'No API keys configured'}
                            </span>
                            <span className="status-detail">
                                {aiStatus.catalog_size} components in catalog
                            </span>
                        </div>
                    </div>
                )}

                <div className="search-section">
                    <div className="upload-section">
                        {!previewUrl ? (
                            <div
                                className={`upload-area ${dragOver ? 'drag-over' : ''}`}
                                onDrop={handleDrop}
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onClick={() => document.getElementById('ai-file-input').click()}
                            >
                                <Upload size={48} className="upload-icon" />
                                <h3>Drop your image here or click to browse</h3>
                                <p>Supports: PNG, JPG, JPEG, WEBP</p>
                                <input
                                    id="ai-file-input"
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
                                <button
                                    onClick={searchWithAI}
                                    className="btn btn-primary search-btn ai-search-btn"
                                    disabled={loading}
                                >
                                    {loading ? (
                                        <>
                                            <span className="loading-spinner"></span>
                                            Analyzing with AI...
                                        </>
                                    ) : (
                                        <>
                                            <Sparkles size={20} />
                                            Find with AI
                                        </>
                                    )}
                                </button>
                            </div>
                        )}
                    </div>

                    {error && (
                        <div className="error-message">
                            <AlertCircle size={20} />
                            {error}
                        </div>
                    )}
                </div>

                {/* AI Result */}
                {result && (
                    <div className="ai-result-section">
                        <h2 className="result-title">
                            <Sparkles size={24} />
                            AI Analysis Result
                        </h2>

                        <div className="provider-badge">
                            Powered by: {result.provider}
                        </div>

                        {result.result ? (
                            <div className="ai-match-card">
                                <div className="match-header">
                                    <CheckCircle size={24} className="match-icon" />
                                    <h3>Match Found</h3>
                                    <span className={`confidence-badge ${result.result.confidence?.toLowerCase()}`}>
                                        {result.result.confidence} Confidence
                                    </span>
                                </div>

                                <div className="match-content">
                                    <div className="match-image-container">
                                        {result.result.image_url && (
                                            <img
                                                src={`${STATIC_BASE_URL}${result.result.image_url}`}
                                                alt={result.result.name}
                                                className="match-image"
                                            />
                                        )}
                                    </div>

                                    <div className="match-info">
                                        <h4 className="component-name">{result.result.name}</h4>
                                        {result.result.reasoning && (
                                            <div className="reasoning">
                                                <strong>AI Reasoning:</strong>
                                                <p>{result.result.reasoning}</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="no-match-card">
                                <AlertCircle size={48} className="no-match-icon" />
                                <h3>No Match Found</h3>
                                <p>{result.reasoning || 'The uploaded image does not match any existing component in our database.'}</p>
                                <Link to="/add-component" className="btn btn-secondary">
                                    Add as New Component
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AiFinder;
