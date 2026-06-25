const { body, validationResult } = require('express-validator');

const validateProject = [
  body('title')
    .if((value, { req }) => req.method === 'POST' || value !== undefined)
    .trim()
    .notEmpty().withMessage('Project title is required')
    .isLength({ min: 3 }).withMessage('Project title must be at least 3 characters long'),
  
  body('description')
    .if((value, { req }) => req.method === 'POST' || value !== undefined)
    .trim()
    .notEmpty().withMessage('Description is required')
    .isLength({ min: 5 }).withMessage('Description must be at least 5 characters long'),
  
  body('studentName')
    .if((value, { req }) => req.method === 'POST' || value !== undefined)
    .trim()
    .notEmpty().withMessage('Student name is required')
    .isLength({ min: 2 }).withMessage('Student name must be at least 2 characters long'),
  
  body('status')
    .optional()
    .isIn(['Pending', 'In Progress', 'Completed']).withMessage('Status must be Pending, In Progress, or Completed'),
  
  body('dueDate')
    .if((value, { req }) => req.method === 'POST' || value !== undefined)
    .notEmpty().withMessage('Due date is required')
    .isISO8601().withMessage('Due date must be a valid ISO 8601 date format'),
  
  body('githubRepository')
    .optional()
    .trim(),

  body('technologies')
    .optional()
    .isArray().withMessage('Technologies must be an array of strings'),
  
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ 
        success: false,
        errors: errors.array().map(err => ({ field: err.path, message: err.msg })) 
      });
    }
    next();
  }
];

module.exports = {
  validateProject
};
