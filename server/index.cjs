const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

const app = express();
const PORT = 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, 'uploads/'))
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname)
  }
});

const upload = multer({ storage: storage });

// Mock Data
let users = [
  { id: 1, name: 'John Doe', email: 'john@example.com', credits: 85, role: 'user' },
  { id: 2, name: 'Jane Smith', email: 'jane@example.com', credits: 120, role: 'user' },
  { id: 3, name: 'Admin User', email: 'admin@example.com', credits: 0, role: 'admin' }
];

let complaints = [
  {
    id: 1,
    userId: 1,
    name: 'John Doe',
    location: '123 Main St',
    description: 'Overflowing garbage bin on Main Street',
    photo: null,
    status: 'pending',
    assignedWorker: null,
    createdAt: new Date().toISOString()
  }
];

let reports = [
  {
    id: 1,
    complaintId: 1,
    userId: 1,
    description: 'Worker did not show up as scheduled',
    status: 'open',
    createdAt: new Date().toISOString()
  }
];

let workers = [
  { id: 1, name: 'Worker A', phone: '123-456-7890', priceSteel: 5.5, pricePlastic: 3.2, pricePaper: 2.8 },
  { id: 2, name: 'Worker B', phone: '123-456-7891', priceSteel: 5.8, pricePlastic: 3.5, pricePaper: 3.0 },
  { id: 3, name: 'Worker C', phone: '123-456-7892', priceSteel: 5.3, pricePlastic: 3.0, pricePaper: 2.5 },
  { id: 4, name: 'Worker D', phone: '123-456-7893', priceSteel: 5.7, pricePlastic: 3.3, pricePaper: 2.9 },
  { id: 5, name: 'Worker E', phone: '123-456-7894', priceSteel: 5.6, pricePlastic: 3.4, pricePaper: 3.1 }
];

let redeemCodes = [];

// Auth routes (mock)
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email);
  
  if (user) {
    res.json({ 
      success: true, 
      user: { id: user.id, name: user.name, email: user.email, role: user.role, credits: user.credits }
    });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

// Complaint routes
app.post('/api/complaints', upload.single('photo'), (req, res) => {
  const { userId, name, location, description } = req.body;
  const photoPath = req.file ? `/uploads/${req.file.filename}` : null;
  
  const newComplaint = {
    id: complaints.length + 1,
    userId: parseInt(userId),
    name,
    location,
    description,
    photo: photoPath,
    status: 'pending',
    assignedWorker: null,
    createdAt: new Date().toISOString()
  };
  
  complaints.push(newComplaint);
  console.log('New complaint received - Admin notified!');
  
  res.json({ success: true, complaint: newComplaint });
});

app.get('/api/complaints', (req, res) => {
  const { userId } = req.query;
  
  if (userId) {
    const userComplaints = complaints.filter(c => c.userId === parseInt(userId));
    res.json({ complaints: userComplaints });
  } else {
    res.json({ complaints });
  }
});

app.put('/api/complaints/:id/assign', (req, res) => {
  const { id } = req.params;
  const { workerId } = req.body;
  
  const complaint = complaints.find(c => c.id === parseInt(id));
  if (complaint) {
    complaint.assignedWorker = workerId;
    complaint.status = 'assigned';
    res.json({ success: true, complaint });
  } else {
    res.status(404).json({ success: false, message: 'Complaint not found' });
  }
});

app.put('/api/complaints/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const complaint = complaints.find(c => c.id === parseInt(id));
  if (complaint) {
    complaint.status = status;
    res.json({ success: true, complaint });
  } else {
    res.status(404).json({ success: false, message: 'Complaint not found' });
  }
});

// Report routes
app.post('/api/reports', (req, res) => {
  const { complaintId, userId, description } = req.body;
  
  const newReport = {
    id: reports.length + 1,
    complaintId: parseInt(complaintId),
    userId: parseInt(userId),
    description,
    status: 'open',
    createdAt: new Date().toISOString()
  };
  
  reports.push(newReport);
  console.log('New report received - Admin notified!');
  
  res.json({ success: true, report: newReport });
});

app.get('/api/reports', (req, res) => {
  res.json({ reports });
});

app.put('/api/reports/:id/status', (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const report = reports.find(r => r.id === parseInt(id));
  if (report) {
    report.status = status;
    res.json({ success: true, report });
  } else {
    res.status(404).json({ success: false, message: 'Report not found' });
  }
});

// Credits routes
app.post('/api/credits/add', (req, res) => {
  const { userId, amount } = req.body;
  
  const user = users.find(u => u.id === parseInt(userId));
  if (user) {
    user.credits += parseInt(amount);
    res.json({ success: true, user });
  } else {
    res.status(404).json({ success: false, message: 'User not found' });
  }
});

app.post('/api/credits/redeem', (req, res) => {
  const { userId } = req.body;
  
  const user = users.find(u => u.id === parseInt(userId));
  if (user && user.credits >= 100) {
    user.credits -= 100;
    const redeemCode = `WMS-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    
    redeemCodes.push({
      id: redeemCodes.length + 1,
      userId: parseInt(userId),
      code: redeemCode,
      createdAt: new Date().toISOString()
    });
    
    res.json({ success: true, redeemCode, remainingCredits: user.credits });
  } else {
    res.status(400).json({ success: false, message: 'Insufficient credits' });
  }
});

// Workers routes
app.get('/api/workers', (req, res) => {
  res.json({ workers });
});

// Users routes
app.get('/api/users', (req, res) => {
  const usersWithoutPasswords = users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    credits: u.credits,
    role: u.role
  }));
  res.json({ users: usersWithoutPasswords });
});

// Green Champion route
app.get('/api/green-champion', (req, res) => {
  const topUser = users.filter(u => u.role === 'user').reduce((prev, current) => {
    return (prev.credits > current.credits) ? prev : current;
  });
  
  res.json({ champion: topUser });
});

app.listen(PORT, () => {
  console.log(`Waste Management Server running on port ${PORT}`);
});