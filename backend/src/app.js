const express = require('express');
const cors = require('cors');
const sampleRoutes = require('./routes/sampleRoutes');
const authRoutes = require('./routes/authRoutes');
const sessionRoutes = require('./routes/sessionRoutes');
const interviewRoutes = require('./routes/interviewRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const questionBankRoutes = require('./routes/questionBankRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:4173',
    'http://127.0.0.1:4173',
    'http://localhost:4174',
    'http://127.0.0.1:4174',
    'http://localhost:4175',
    'http://127.0.0.1:4175',
    'http://localhost:4176',
    'http://127.0.0.1:4176',
  ],
  credentials: true,
}));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/questions', questionBankRoutes);
app.use('/api', sampleRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

app.use(errorHandler);

module.exports = app;
