const mongoose = require('mongoose');
const { isInMemory } = require('../config/db');
const crypto = require('crypto');

// 1. Define Mongoose Schema
const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, required: true, trim: true },
  status: { 
    type: String, 
    required: true, 
    enum: ['Pending', 'In Progress', 'Completed'],
    default: 'Pending'
  },
  studentName: { type: String, required: true, trim: true },
  dueDate: { type: Date, required: true },
  comments: [
    {
      text: { type: String, required: true },
      author: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    }
  ],
  activities: [
    {
      action: { type: String, required: true },
      performedBy: { type: String, required: true },
      createdAt: { type: Date, default: Date.now }
    }
  ],
  githubRepository: { type: String, trim: true, default: '' },
  technologies: [{ type: String, trim: true }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

const MongooseProject = mongoose.model('Project', ProjectSchema);

// 2. Define In-Memory Storage & Operations
let memoryStore = [];

// Seed with some mock data for previewing if running in-memory
const seedData = [
  {
    _id: 'mock-1',
    title: 'AR Navigation App',
    description: 'An augmented reality smartphone app to navigate campus buildings using camera tracking.',
    status: 'In Progress',
    studentName: 'Alice Johnson',
    githubRepository: 'https://github.com/YenduriRajasri01/ar-navigation',
    technologies: ['React Native', 'ARKit', 'Node.js', 'Swift'],
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days from now
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    comments: [
      {
        text: 'Started building the campus corridor map in ARKit. Testing spatial anchors next.',
        author: 'student@cs.edu',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        text: 'Make sure it is calibrated correctly near the library entrance.',
        author: 'admin@cs.edu',
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    activities: [
      {
        action: 'Project created',
        performedBy: 'admin@cs.edu',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        action: 'Status updated to In Progress',
        performedBy: 'student@cs.edu',
        createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    _id: 'mock-2',
    title: 'Smart Greenhouse Controller',
    description: 'IoT automated plant watering and temperature regulator using ESP32.',
    status: 'Completed',
    studentName: 'Bob Smith',
    githubRepository: 'https://github.com/YenduriRajasri01/smart-greenhouse',
    technologies: ['ESP32', 'C++', 'IoT', 'MQTT'],
    dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(), // 2 days ago
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    comments: [
      {
        text: 'ESP32 is connected to the soil moisture sensors and water pump.',
        author: 'student@cs.edu',
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        text: 'Great job. The automated logs are working correctly.',
        author: 'admin@cs.edu',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      }
    ],
    activities: [
      {
        action: 'Project created',
        performedBy: 'admin@cs.edu',
        createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        action: 'Status updated to In Progress',
        performedBy: 'student@cs.edu',
        createdAt: new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString()
      },
      {
        action: 'Status updated to Completed',
        performedBy: 'admin@cs.edu',
        createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
      }
    ]
  },
  {
    _id: 'mock-3',
    title: 'Portfolio Website Generator',
    description: 'A markdown-based portfolio builder with customizable CSS themes.',
    status: 'Pending',
    studentName: 'Charlie Brown',
    githubRepository: '',
    technologies: ['React', 'Vite', 'Tailwind CSS'],
    dueDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    comments: [],
    activities: [
      {
        action: 'Project created',
        performedBy: 'admin@cs.edu',
        createdAt: new Date().toISOString()
      }
    ]
  }
];

memoryStore.push(...seedData);

class Project {
  static async find(queryOpts = {}) {
    if (!isInMemory()) {
      return MongooseProject.find(queryOpts);
    }
    return [...memoryStore];
  }

  static async findWithQuery({ search, status, sort }) {
    if (!isInMemory()) {
      let query = {};
      if (search) {
        query.$or = [
          { title: { $regex: search, $options: 'i' } },
          { description: { $regex: search, $options: 'i' } }
        ];
      }
      if (status) {
        query.status = status;
      }
      let cursor = MongooseProject.find(query);
      if (sort === 'oldest') {
        cursor = cursor.sort({ createdAt: 1 });
      } else {
        cursor = cursor.sort({ createdAt: -1 }); // Default to newest
      }
      return cursor;
    }

    // In-memory searching, filtering, and sorting
    let results = [...memoryStore];

    if (search) {
      const searchLower = search.toLowerCase();
      results = results.filter(p => 
        p.title.toLowerCase().includes(searchLower) || 
        p.description.toLowerCase().includes(searchLower)
      );
    }

    if (status) {
      results = results.filter(p => p.status === status);
    }

    if (sort === 'oldest') {
      results.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else {
      results.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    }

    return results;
  }

  static async findById(id) {
    if (!isInMemory()) {
      return MongooseProject.findById(id);
    }
    return memoryStore.find(p => p._id === id) || null;
  }

  static async create(data) {
    if (!isInMemory()) {
      return MongooseProject.create(data);
    }
    const newProject = {
      _id: crypto.randomUUID(),
      title: data.title,
      description: data.description,
      status: data.status || 'Pending',
      studentName: data.studentName,
      githubRepository: data.githubRepository || '',
      technologies: data.technologies || [],
      dueDate: new Date(data.dueDate).toISOString(),
      comments: data.comments || [],
      activities: data.activities || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    memoryStore.push(newProject);
    return newProject;
  }

  static async findByIdAndUpdate(id, data, options = {}) {
    if (!isInMemory()) {
      return MongooseProject.findByIdAndUpdate(id, data, { new: true, runValidators: true });
    }
    const index = memoryStore.findIndex(p => p._id === id);
    if (index === -1) return null;
    
    memoryStore[index] = {
      ...memoryStore[index],
      ...data,
      dueDate: data.dueDate ? new Date(data.dueDate).toISOString() : memoryStore[index].dueDate,
      githubRepository: data.githubRepository !== undefined ? data.githubRepository : memoryStore[index].githubRepository,
      technologies: data.technologies !== undefined ? data.technologies : memoryStore[index].technologies,
      updatedAt: new Date().toISOString()
    };
    return memoryStore[index];
  }

  static async findByIdAndDelete(id) {
    if (!isInMemory()) {
      return MongooseProject.findByIdAndDelete(id);
    }
    const index = memoryStore.findIndex(p => p._id === id);
    if (index === -1) return null;
    const deleted = memoryStore[index];
    memoryStore.splice(index, 1);
    return deleted;
  }

  static async addComment(id, comment) {
    const activity = {
      action: `Added comment: "${comment.text.substring(0, 30)}${comment.text.length > 30 ? '...' : ''}"`,
      performedBy: comment.author,
      createdAt: new Date()
    };
    if (!isInMemory()) {
      return MongooseProject.findByIdAndUpdate(
        id,
        { 
          $push: { 
            comments: comment,
            activities: activity
          }
        },
        { new: true }
      );
    }
    const index = memoryStore.findIndex(p => p._id === id);
    if (index === -1) return null;
    
    if (!memoryStore[index].comments) memoryStore[index].comments = [];
    if (!memoryStore[index].activities) memoryStore[index].activities = [];
    
    memoryStore[index].comments.push({
      ...comment,
      createdAt: new Date().toISOString()
    });
    memoryStore[index].activities.push({
      ...activity,
      createdAt: new Date().toISOString()
    });
    
    memoryStore[index].updatedAt = new Date().toISOString();
    return memoryStore[index];
  }

  static async addActivity(id, activity) {
    if (!isInMemory()) {
      return MongooseProject.findByIdAndUpdate(
        id,
        { $push: { activities: activity } },
        { new: true }
      );
    }
    const index = memoryStore.findIndex(p => p._id === id);
    if (index === -1) return null;
    if (!memoryStore[index].activities) memoryStore[index].activities = [];
    
    memoryStore[index].activities.push({
      ...activity,
      createdAt: new Date().toISOString()
    });
    memoryStore[index].updatedAt = new Date().toISOString();
    return memoryStore[index];
  }

  static async getStats() {
    if (!isInMemory()) {
      const all = await MongooseProject.find({});
      return this._calculateStats(all);
    }
    return this._calculateStats(memoryStore);
  }

  static _calculateStats(projects) {
    const total = projects.length;
    const pending = projects.filter(p => p.status === 'Pending').length;
    const inProgress = projects.filter(p => p.status === 'In Progress').length;
    const completed = projects.filter(p => p.status === 'Completed').length;
    return { total, pending, inProgress, completed };
  }
}

module.exports = Project;
