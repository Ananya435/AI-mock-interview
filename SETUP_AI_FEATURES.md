# AI-Powered Interview Features Setup Guide

## 🎯 Overview

Your project has **Resume/Project Summary** and **Job Description Focus** features fully implemented! These features generate personalized interview questions based on:

- ✅ Candidate's resume/project highlights
- ✅ Job description requirements
- ✅ Technical skills and experience level
- ✅ Target role and seniority

## 🔧 Current Status

### ✅ What's Already Working:

1. **Frontend UI** - Text areas for resume summary and job description
2. **Backend API** - Endpoints to receive and store the data
3. **Database Schema** - Fields for `resumeSummary` and `jobDescription`
4. **AI Integration** - Complete AI service ready to generate tailored questions

### ⚠️ What Needs Configuration:

**AI API Key** - To enable AI-powered question generation, you need to add an API key.

---

## 🚀 Quick Setup (5 minutes)

### Option 1: Google Gemini (FREE & Recommended)

1. **Get Free API Key:**
   - Visit: https://aistudio.google.com/app/apikey
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the key

2. **Add to Backend:**
   - Open `backend/.env`
   - Find the line: `GEMINI_API_KEY=`
   - Paste your key: `GEMINI_API_KEY=your_actual_key_here`

3. **Restart Backend:**
   ```bash
   cd backend
   npm start
   ```

### Option 2: OpenAI (Paid)

1. **Get API Key:**
   - Visit: https://platform.openai.com/api-keys
   - Create account and add billing
   - Generate API key

2. **Add to Backend:**
   - Open `backend/.env`
   - Add: `OPENAI_API_KEY=your_openai_key_here`
   - Add: `OPENAI_MODEL=gpt-4o-mini`

3. **Restart Backend**

---

## 📝 How to Use the Features

### 1. Create Interview Session

Navigate to **Interview Sessions** page and fill out the form:

#### **Resume/Project Summary** (Left textarea)
Paste your resume highlights or project details:

```
Role: Senior Full Stack Developer
Experience: 5 years
Tech stack: React, Node.js, MongoDB, AWS

Projects:
- E-commerce Platform - Built scalable microservices handling 100k+ daily users
- Real-time Chat App - Implemented WebSocket connections with Redis pub/sub
- Analytics Dashboard - Created data visualization with D3.js and React
```

#### **Job Description Focus** (Right textarea)
Paste the job requirements or interview focus areas:

```
Requirements:
- 3+ years experience with React and Node.js
- Strong understanding of system design and scalability
- Experience with cloud platforms (AWS/Azure)
- Knowledge of microservices architecture
- Excellent problem-solving skills

Focus Areas:
- React performance optimization
- Database design and optimization
- API design best practices
- System architecture decisions
```

### 2. Generate AI Questions

When you create the session, the AI will:

1. ✅ Analyze your resume summary
2. ✅ Review job description requirements
3. ✅ Generate personalized questions that:
   - Reference your actual projects
   - Match the job requirements
   - Test relevant technical skills
   - Vary in difficulty appropriately

### 3. Example Generated Questions

**Without Resume/Job Description:**
- "Explain the difference between REST and GraphQL"
- "What are the key principles of OOP?"

**With Resume/Job Description:**
- "In your E-commerce Platform project handling 100k+ daily users, how did you approach database optimization and what specific techniques did you use?"
- "The job requires experience with microservices architecture. Describe how you designed the microservices for your E-commerce Platform and what trade-offs you considered."
- "Given your experience with React and the job's focus on performance optimization, explain how you would optimize a React application with large lists and frequent updates."

---

## 🧪 Testing the Features

### Test 1: Without AI (Fallback Mode)

If no API key is configured, the system uses smart fallback questions that still reference your role and tech stack.

### Test 2: With AI (Full Power)

1. Add API key to `.env`
2. Restart backend
3. Create new session with resume summary and job description
4. Click "Practice" to see personalized questions

### Verify It's Working:

✅ Questions mention your specific projects by name
✅ Questions reference technologies from your resume
✅ Questions align with job description requirements
✅ Difficulty matches your experience level

---

## 🎨 Feature Highlights

### Smart Resume Parsing

Upload a PDF/DOCX resume and the system automatically:
- Extracts your name, role, and experience
- Identifies technical skills
- Parses project details
- Suggests appropriate difficulty level
- Pre-fills the resume summary field

### Live AI Plan Preview

As you fill the form, see:
- Setup readiness score (increases with more context)
- Question preview
- Focus areas based on your inputs
- Feedback rubric

### Tailored Feedback

After completing practice:
- Technical feedback per question
- Suggestions for improvement
- Score based on answer quality
- Specific areas to strengthen

---

## 🔍 Troubleshooting

### Questions Don't Reference My Resume

**Cause:** AI API key not configured or invalid

**Solution:**
1. Check `backend/.env` has valid `GEMINI_API_KEY` or `OPENAI_API_KEY`
2. Restart backend server
3. Check backend console for errors

### Resume Upload Not Working

**Cause:** Cloudinary credentials issue

**Solution:**
- Your Cloudinary is already configured in `.env`
- Check backend console for upload errors

### Generic Questions Instead of Personalized

**Cause:** Resume summary or job description fields are empty

**Solution:**
1. Fill both text areas with detailed information
2. Include specific project names and technologies
3. Add concrete job requirements

---

## 📊 Data Flow

```
User Input (Frontend)
    ↓
Resume Summary + Job Description
    ↓
Backend API (/api/sessions)
    ↓
Stored in Database (MongoDB)
    ↓
AI Service (generateTailoredInterviewQuestions)
    ↓
Gemini/OpenAI API
    ↓
Personalized Questions
    ↓
Practice Interview Page
```

---

## 🎓 Best Practices

### For Resume Summary:
- Include 3-5 key projects with brief descriptions
- List main technologies you've used
- Mention years of experience
- Add quantifiable achievements (users, performance, scale)

### For Job Description:
- Paste actual job requirements
- Include must-have skills
- Add nice-to-have skills
- Mention specific technologies or frameworks
- Include any focus areas mentioned in the job posting

### For Better Questions:
- Be specific in both fields
- Use real project names
- Include technical details
- Mention concrete metrics
- Add context about your role

---

## 🆘 Support

If you encounter issues:

1. Check backend console for errors
2. Verify API key is valid
3. Ensure MongoDB connection is working
4. Check network requests in browser DevTools
5. Review backend logs for AI service errors

---

## 🎉 Summary

Your **Resume/Project Summary** and **Job Description Focus** features are **fully implemented and ready to use**!

**To activate:**
1. Add `GEMINI_API_KEY` to `backend/.env` (free from Google)
2. Restart backend
3. Fill resume summary and job description when creating sessions
4. Enjoy personalized interview questions!

**Without AI key:**
- Features still work with smart fallback questions
- Questions reference your role and tech stack
- Less personalized but still useful

---

Made with ❤️ for better interview preparation!
