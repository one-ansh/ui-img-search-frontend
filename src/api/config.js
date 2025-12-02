// API Configuration - Remove hardcoded URLs
const API_BASE_URL = process.env.REACT_APP_API_URL || '/comp-sherlock-api';
const STATIC_BASE_URL = process.env.REACT_APP_STATIC_URL || '';

export { API_BASE_URL, STATIC_BASE_URL };