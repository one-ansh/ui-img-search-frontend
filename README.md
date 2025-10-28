# Components Sherlock - Frontend

React frontend for searching and managing UI components using AI-powered image similarity.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Start Development Server
```bash
npm start
```

App runs on: **http://localhost:3000**

## 📁 Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js        # Navigation bar
│   │   ├── SearchBar.js     # Search input
│   │   └── ComponentCard.js # Component display
│   ├── pages/
│   │   ├── Home.js          # Landing page
│   │   ├── FindComponent.js # Search page
│   │   ├── AddComponent.js  # Upload page
│   │   └── ComponentsGallery.js # Browse all
│   ├── App.js               # Main router
│   ├── App.css              # Global styles
│   └── index.js             # Entry point
└── package.json
```

## 🔧 Configuration

**Backend API URL:** Configured in `package.json`
```json
{
  "proxy": "http://localhost:5000"
}
```

For production, update axios calls to use full URL.

## 📦 Build for Production

```bash
npm run build
```

Creates optimized build in `build/` directory.

## 🎨 Features

- 🔍 **Find Component** - Upload design, find similar components
- ➕ **Add Component** - Upload new components with metadata
- 🖼️ **Gallery** - Browse all components
- 🎯 **AI-Powered** - CLIP model for accurate visual search

## 🧪 Testing

1. Ensure backend is running on port 5000
2. Start frontend: `npm start`
3. Navigate to http://localhost:3000
4. Test upload and search features

## 📝 Dependencies

- React 18.2.0
- React Router 6.20.0
- Axios 1.6.2
- Lucide React (icons)
