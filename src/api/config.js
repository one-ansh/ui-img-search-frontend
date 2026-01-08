// API Configuration for Development and Production
// Uses environment variables with sensible defaults

// For development: Uses localhost:5000
// For production: Set REACT_APP_API_URL to your backend URL (e.g., https://api.yourdomain.com)
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/comp-sherlock-api';

// Static assets base URL (for serving images, etc.)
const STATIC_BASE_URL = process.env.REACT_APP_STATIC_URL || 'http://localhost:5000';

export { API_BASE_URL, STATIC_BASE_URL };