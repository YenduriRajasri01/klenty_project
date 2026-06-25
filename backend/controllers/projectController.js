const Project = require('../models/Project');
const { isInMemory } = require('../config/db');

// @desc    Get all projects (with optional search, filter, and sort)
// @route   GET /api/projects
// @access  Public
exports.getProjects = async (req, res, next) => {
  try {
    const { search, status, sort } = req.query;
    const projects = await Project.findWithQuery({ search, status, sort });
    res.status(200).json({
      success: true,
      count: projects.length,
      database: isInMemory() ? 'In-Memory Fallback' : 'MongoDB',
      data: projects
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Public
exports.getProjectById = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: `Project not found with id of ${req.params.id}`
      });
    }
    res.status(200).json({
      success: true,
      database: isInMemory() ? 'In-Memory Fallback' : 'MongoDB',
      data: project
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Create new project
// @route   POST /api/projects
// @access  Public
exports.createProject = async (req, res, next) => {
  try {
    const { userEmail, ...projectData } = req.body;
    const email = userEmail || 'system@cs.edu';
    
    // Set initial activity log
    projectData.activities = [
      {
        action: 'Project created',
        performedBy: email,
        createdAt: new Date()
      }
    ];
    projectData.comments = [];

    const project = await Project.create(projectData);
    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Public
exports.updateProject = async (req, res, next) => {
  try {
    const oldProject = await Project.findById(req.params.id);
    if (!oldProject) {
      return res.status(404).json({
        success: false,
        error: `Project not found with id of ${req.params.id}`
      });
    }

    const { userEmail, ...updateData } = req.body;
    
    let project = await Project.findByIdAndUpdate(req.params.id, updateData, {
      new: true
    });

    // Record activity logs based on the type of update
    if (updateData.status && updateData.status !== oldProject.status) {
      const email = userEmail || 'system@cs.edu';
      project = await Project.addActivity(req.params.id, {
        action: `Status updated from ${oldProject.status} to ${updateData.status}`,
        performedBy: email
      });
    } else if (userEmail) {
      project = await Project.addActivity(req.params.id, {
        action: 'Modified project details',
        performedBy: userEmail
      });
    }

    res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Public
exports.deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) {
      return res.status(404).json({
        success: false,
        error: `Project not found with id of ${req.params.id}`
      });
    }
    res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
      data: {}
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/projects/stats
// @access  Public
exports.getStats = async (req, res, next) => {
  try {
    const stats = await Project.getStats();
    res.status(200).json({
      success: true,
      database: isInMemory() ? 'In-Memory Fallback' : 'MongoDB',
      data: stats
    });
  } catch (err) {
    next(err);
  }
};

// @desc    Add comment to project
// @route   POST /api/projects/:id/comments
// @access  Public
exports.addComment = async (req, res, next) => {
  try {
    const { text, author } = req.body;
    if (!text || !author) {
      return res.status(400).json({
        success: false,
        error: 'Comment text and author are required'
      });
    }
    const project = await Project.addComment(req.params.id, { text, author });
    if (!project) {
      return res.status(404).json({
        success: false,
        error: `Project not found with id of ${req.params.id}`
      });
    }
    res.status(201).json({
      success: true,
      message: 'Comment added successfully',
      data: project
    });
  } catch (err) {
    next(err);
  }
};
