# AI Mock Interview Platform

A full-stack interview preparation platform with AI-powered personalized question generation based on your resume and target job description.

## ✨ Features

### 🎯 Core Features
- **AI-Powered Questions** - Generate personalized interview questions using Gemini/OpenAI
- **Resume Analysis** - Upload PDF/DOCX resumes for automatic parsing
- **Job Description Matching** - Tailor questions to specific job requirements
- **Multiple Interview Types** - Technical, Behavioral, HR, Coding, System Design, Mixed
- **Real-time Practice** - Timed interview sessions with live scoring
- **Detailed Feedback** - Get technical feedback on each answer
- **Session Management** - Track completed and scheduled sessions
- **Smart Fallback** - Works even without AI API (uses intelligent question banks)

### 🚀 Key Highlights
- ✅ **Resume/Project Summary** - Paste or upload your resume for personalized questions
- ✅ **Job Description Focus** - Add job requirements for targeted preparation
- ✅ **AI Voice Interviewer** - Optional voice-based interview mode
- ✅ **Video Practice Mode** - Practice with webcam for realistic experience
- ✅ **Progress Tracking** - Monitor your performance over time
- ✅ **Multiple Difficulty Levels** - Beginner, Intermediate, Advanced

## 🛠️ Tech Stack

### Frontend
- React 18 with Vite
- TailwindCSS for styling
- React Router for navigation
- Axios for API calls
- React Hot Toast for notifications
- Lucide React for icons

### Backend
- Node.js & Express
- MongoDB with Mongoose
- JWT Authentication
- Cloudinary for file uploads
- Gemini/OpenAI AI integration
- SMTP email service

## 📦 Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd internship-project
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `backend/.env` file (copy from `.env.example`):
```env
PORT=4000
JWT_SECRET=your_secret_key
MONGO_URI=your_mongodb_connection_string
GEMINI_API_KEY=your_gemini_api_key
# ... other variables
```

### 3. Frontend Setup
```bash
cd frontend
npm install
```

Create `frontend/.env` file:
```env
VITE_API_URL=http://localhost:4000/api
```

### 4. Run Application

**Backend:**
```bash
cd backend
npm start
```

**Frontend:**
```bash
cd frontend
npm run dev
```

Visit: `http://localhost:5173`

## 🔑 AI Setup (Important!)

To enable **Resume/Project Summary** and **Job Description Focus** features:

### Get Free Gemini API Key (Recommended)
1. Visit: https://aistudio.google.com/app/apikey
2. Sign in with Google
3. Create API key
4. Add to `backend/.env`: `GEMINI_API_KEY=your_key_here`
5. Restart backend

**📖 See [SETUP_AI_FEATURES.md](./SETUP_AI_FEATURES.md) for detailed guide**

## 📝 Usage

### 1. Register/Login
- Create account with email verification (OTP)
- Login to access dashboard

### 2. Create Interview Session
- Fill session details (title, candidate name, role)
- Select interview type and difficulty
- **Add Resume Summary** - Paste your resume highlights or upload PDF/DOCX
- **Add Job Description** - Paste job requirements
- Configure duration and question count
- Enable AI voice or video mode (optional)

### 3. Practice Interview
- Answer questions in timed session
- Navigate between questions
- Submit when complete
- Review detailed feedback

### 4. Track Progress
- View completed sessions
- Check scores and feedback
- Identify improvement areas

## 🎯 How Resume/Job Description Features Work

### Without AI Key:
- Uses smart fallback questions
- References your role and tech stack
- Generic but useful questions

### With AI Key:
- Analyzes your resume summary
- Reviews job description requirements
- Generates personalized questions that:
  - Reference your actual projects by name
  - Match job requirements
  - Test relevant skills
  - Vary appropriately in difficulty

### Example:

**Input:**
- Resume: "Built e-commerce platform with React, Node.js, handling 100k users"
- Job: "Requires React, system design, scalability experience"

**Generated Question:**
> "In your e-commerce platform handling 100k users, how did you approach database optimization and what specific techniques did you use to ensure scalability?"

## 📂 Project Structure

```
internship-project/
├── backend/
│   ├── src/
│   │   ├── controllers/     # Request handlers
│   │   ├── models/          # MongoDB schemas
│   │   ├── routes/          # API routes
│   │   ├── middleware/      # Auth, error handling
│   │   ├── utils/           # AI service, helpers
│   │   └── config/          # DB, Cloudinary, SMTP
│   ├── .env                 # Environment variables
│   └── server.js            # Entry point
├── frontend/
│   ├── src/
│   │   ├── pages/           # Page components
│   │   ├── components/      # Reusable components
│   │   ├── services/        # API calls
│   │   ├── context/         # Auth context
│   │   ├── routes/          # Route configuration
│   │   └── utils/           # Helper functions
│   └── index.html
└── README.md
```

## 🔧 Configuration

### Environment Variables

**Backend (.env):**
- `PORT` - Server port (default: 4000)
- `MONGO_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT tokens
- `GEMINI_API_KEY` - Google Gemini API key (for AI features)
- `OPENAI_API_KEY` - OpenAI API key (alternative to Gemini)
- `CLOUDINARY_*` - Cloudinary credentials for file uploads
- `SMTP_*` - Email service configuration

**Frontend (.env):**
- `VITE_API_URL` - Backend API URL

## 🧪 Testing

### Test Resume/Job Description Features:

1. **Without AI:**
   - Create session without API key
   - Questions will be from fallback bank
   - Still references role and topics

2. **With AI:**
   - Add `GEMINI_API_KEY` to backend/.env
   - Restart backend
   - Create session with resume summary and job description
   - Verify questions reference your specific projects

## 🐛 Troubleshooting

### Questions Not Personalized?
- Check if `GEMINI_API_KEY` is set in `backend/.env`
- Restart backend server
- Fill both resume summary and job description fields

### Resume Upload Fails?
- Verify Cloudinary credentials in `.env`
- Check file size (max 10MB)
- Ensure file is PDF or DOCX

### Backend Connection Error?
- Check MongoDB connection string
- Ensure MongoDB is running
- Verify backend is running on correct port

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/verify-register-otp` - Verify registration OTP
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-login-otp` - Verify login OTP

### Sessions
- `GET /api/sessions` - Get all sessions
- `POST /api/sessions` - Create new session
- `GET /api/sessions/:id` - Get session by ID
- `GET /api/sessions/:id/questions` - Generate AI questions
- `PUT /api/sessions/:id` - Update session

### Upload
- `POST /api/upload/resume` - Upload and parse resume

## 🎨 Features in Detail

### Smart Resume Parsing
- Extracts name, role, experience
- Identifies technical skills
- Parses project details
- Suggests difficulty level
- Auto-fills form fields

### Live AI Plan Preview
- Setup readiness score
- Question preview
- Focus areas
- Feedback rubric

### Tailored Feedback
- Per-question analysis
- Improvement suggestions
- Quality scoring
- Strength identification

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License.

## 🙏 Acknowledgments

- Google Gemini for AI capabilities
- OpenAI for alternative AI support
- Cloudinary for file storage
- MongoDB Atlas for database hosting

## 📞 Support

For detailed setup instructions, see [SETUP_AI_FEATURES.md](./SETUP_AI_FEATURES.md)

---

**Made with ❤️ for better interview preparation**
