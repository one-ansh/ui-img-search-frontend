import React, { useState } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '../api/config';
import { FileText, Sparkles } from 'lucide-react';
import './ClassifyBRD.css';

const ClassifyBRD = () => {
  const [brdText, setBrdText] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleClassify = async () => {
    if (!brdText.trim()) {
      setError('Please enter BRD text');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/classify-brd`, {
        text: brdText
      });

      if (response.data.success) {
        setResult(response.data);
      } else {
        setError('Failed to classify BRD text');
      }
    } catch (err) {
      setError(err.response?.data?.error || 'An error occurred during classification');
      console.error('Classification error:', err);
    } finally {
      setLoading(false);
    }
  };

  const clearForm = () => {
    setBrdText('');
    setResult(null);
    setError('');
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return '#22c55e';
    if (confidence >= 0.6) return '#3b82f6';
    return '#f59e0b';
  };

  return (
    <div className="classify-brd-page">
      <div className="page-container">
        <h1 className="page-title">BRD Classification</h1>
        <p className="page-subtitle">
          Analyze your BRD text to determine if it describes a Static or Solid Component
        </p>

        <div className="classify-container">
          <div className="input-section">
            <div className="input-header">
              <FileText size={24} />
              <h3>Enter BRD Requirements</h3>
            </div>
            <textarea
              value={brdText}
              onChange={(e) => setBrdText(e.target.value)}
              className="brd-textarea"
              placeholder="Paste your Business Requirements Document text here...

Example: 'The user should be able to click a button to submit the form. The button should be interactive and provide visual feedback on hover and click states. Upon clicking, it should trigger form validation and submit the data to the backend.'"
              rows="12"
            />

            <div className="button-group">
              <button
                onClick={handleClassify}
                className="btn btn-primary"
                disabled={loading || !brdText.trim()}
              >
                {loading ? (
                  <>
                    <span className="loading-spinner"></span>
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles size={20} />
                    Classify BRD
                  </>
                )}
              </button>

              <button
                onClick={clearForm}
                className="btn btn-secondary"
                disabled={loading}
              >
                Clear
              </button>
            </div>

            {error && (
              <div className="error-message">
                {error}
              </div>
            )}
          </div>

          {result && (
            <div className="result-section">
              <div className="result-header">
                <Sparkles size={24} />
                <h3>Classification Result</h3>
              </div>

              <div className="classification-card">
                <div className="classification-type">
                  <span className="type-label">Component Type:</span>
                  <span className="type-value">{result.classification}</span>
                </div>

                <div className="confidence-bar-container">
                  <div className="confidence-label">
                    <span>Confidence Level</span>
                    <span className="confidence-value">
                      {(result.confidence * 100).toFixed(1)}%
                    </span>
                  </div>
                  <div className="confidence-bar-bg">
                    <div
                      className="confidence-bar-fill"
                      style={{
                        width: `${result.confidence * 100}% `,
                        backgroundColor: getConfidenceColor(result.confidence)
                      }}
                    />
                  </div>
                </div>

                {result.analysis && (
                  <div className="analysis-details">
                    <h4>Analysis Details</h4>
                    <div className="analysis-grid">
                      <div className="analysis-item">
                        <span className="analysis-label">Static Indicators:</span>
                        <span className="analysis-value">{result.analysis.static_indicators}</span>
                      </div>
                      <div className="analysis-item">
                        <span className="analysis-label">Solid Indicators:</span>
                        <span className="analysis-value">{result.analysis.solid_indicators}</span>
                      </div>
                      <div className="analysis-item">
                        <span className="analysis-label">Text Length:</span>
                        <span className="analysis-value">{result.analysis.text_length} chars</span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="explanation-box">
                  <h4>What does this mean?</h4>
                  {result.classification === 'Solid Component' ? (
                    <p>
                      This BRD describes a <strong>Solid/Interactive Component</strong> that includes
                      user interactions such as clicks, inputs, or dynamic behaviors. These components
                      typically handle user actions and state changes.
                    </p>
                  ) : result.classification === 'Static Component' ? (
                    <p>
                      This BRD describes a <strong>Static Component</strong> that primarily displays
                      information without significant user interaction. These components are typically
                      read-only or display-focused elements.
                    </p>
                  ) : (
                    <p>
                      The classification is <strong>Uncertain</strong>. The BRD text may need more
                      specific details about interactivity or display behavior to determine the
                      component type accurately.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassifyBRD;
