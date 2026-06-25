const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const { validateProject } = require('./middleware/validator');
const projectController = require('./controllers/projectController');
const errorHandler = require('./middleware/errorHandler');

// Load environment variables
dotenv.config();

// Initialize express app
const app = express();

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// API Routes
// Note: We register the stats route BEFORE the ID route to prevent Express from treating "stats" as an ID.
app.get('/api/projects/stats', projectController.getStats);
app.get('/api/projects', projectController.getProjects);
app.get('/api/projects/:id', projectController.getProjectById);
app.post('/api/projects', validateProject, projectController.createProject);
app.put('/api/projects/:id', validateProject, projectController.updateProject);
app.post('/api/projects/:id/comments', projectController.addComment);
app.delete('/api/projects/:id', projectController.deleteProject);

// Centralized error handling middleware
app.use(errorHandler);

// Connect to Database and Start Server
const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`🚀 Backend server running on http://localhost:${PORT}`);
  });
}

start();
