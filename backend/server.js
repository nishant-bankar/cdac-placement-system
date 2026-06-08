const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const connectDB = require('./config/db');
const cron = require('node-cron');

dotenv.config();
connectDB();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL, credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/students',     require('./routes/students'));
app.use('/api/companies',    require('./routes/companies'));
app.use('/api/applications', require('./routes/applications'));
app.use('/api/analytics',    require('./routes/analytics'));
app.use('/api/notifications',require('./routes/notifications'));

// Health check
app.get('/', (req, res) => res.json({ message: 'CDAC Placement API running' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: err.message || 'Server Error' });
});

// Cron: auto opt-out pending applications past deadline — runs every hour
cron.schedule('0 * * * *', async () => {
  try {
    const Application = require('./models/Application');
    const result = await Application.updateMany(
      { confirmationStatus: 'Pending', optOutDeadline: { $lt: new Date() } },
      { $set: { confirmationStatus: 'OptOut' } }
    );
    if (result.modifiedCount > 0)
      console.log(`[CRON] Auto opted-out ${result.modifiedCount} applications`);
  } catch (err) {
    console.error('[CRON] Error:', err.message);
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));