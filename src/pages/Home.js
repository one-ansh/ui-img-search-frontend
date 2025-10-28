import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FileText, Image, Plus, Grid } from 'lucide-react';
import './Home.css';

const Home = () => {
  const navigate = useNavigate();

  const features = [
    // BRD Classification removed - to be added later with correct functionality
    // {
    //   icon: <FileText size={48} />,
    //   title: 'BRD Classification',
    //   description: 'Enter BRD text to analyze wheather it should be a Static or Solid Component',
    //   path: '/classify-brd',
    //   color: '#3b82f6'
    // },
    {
      icon: <Image size={48} />,
      title: 'Find Existing Components',
      description: 'Upload a component image to find similar already existing components from the database of 300+ components',
      path: '/find-component',
      color: '#8b5cf6'
    },
    {
      icon: <Plus size={48} />,
      title: 'Add New Component',
      description: 'Upload a component image and name to add a new component to our database and FAISS index',
      path: '/add-component',
      color: '#3b82f6'
    },
    {
      icon: <Grid size={48} />,
      title: 'Component Gallery',
      description: 'Browse and search through our collection of UI components to find exactly what you need for your project',
      path: '/components-gallery',
      color: '#8b5cf6'
    }
  ];

  return (
    <div className="home-page">
      <div className="page-container">
        <h1 className="page-title">Components' Sherlock</h1>
        <p className="page-subtitle">
          Leverage the power of Gen AI for BRD classification and finding similar components
        </p>

        <div className="features-grid">
          {features.map((feature, index) => (
            <div 
              key={index} 
              className="feature-card"
              onClick={() => navigate(feature.path)}
            >
              <div className="feature-icon" style={{ color: feature.color }}>
                {feature.icon}
              </div>
              <h3 className="feature-title">{feature.title}</h3>
              <p className="feature-description">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Home;
