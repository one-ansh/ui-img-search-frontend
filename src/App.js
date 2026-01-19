import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
// import ClassifyBRD from './pages/ClassifyBRD'; // Removed - to be added later with correct functionality
import FindComponent from './pages/FindComponent';
import AddComponent from './pages/AddComponent';
import ComponentGallery from './pages/ComponentGallery';
import AiFinder from './pages/AiFinder';
import './App.css';

function App() {
  return (
    <Router basename="/comp-sherlock">
      <div className="App">
        <Navbar />
        <Routes>
          <Route path="/" element={<Home />} />
          {/* <Route path="/classify-brd" element={<ClassifyBRD />} /> */}
          <Route path="/find-component" element={<FindComponent />} />
          <Route path="/add-component" element={<AddComponent />} />
          <Route path="/components-gallery" element={<ComponentGallery />} />
          <Route path="/ai-finder" element={<AiFinder />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;

