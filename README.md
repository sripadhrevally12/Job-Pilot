JobPilot
An AI-powered job application tracker built to solve a real problem — staying organized during a high-volume job search while getting real feedback on resume-to-JD fit.
Live demo: https://job-pilot-omega-six.vercel.app/login
Backend API: https://jobpilot-api-gzpo.onrender.com
> Note: the backend is hosted on Render's free tier, which sleeps after 15 minutes of inactivity. The first request after idle time may take 30-60 seconds to respond while it wakes up.
---
Why I built this
While applying to software engineering roles, I found myself losing track of which companies I'd applied to, what stage each application was in, and how well my resume actually matched each job description. JobPilot solves all three: a visual pipeline to track applications, and an AI-powered feature that scores how well a resume matches a specific job description and highlights the gaps.
Features
Authentication — secure signup/login with JWT-based sessions and hashed passwords (bcrypt)
Application pipeline — track applications across Applied, Interview, Offer, and Rejected stages, with both drag-and-drop and dropdown-based status updates
AI match scoring — paste your resume and a job description, and get an AI-generated match score (0-100) plus specific gaps to address, powered by Groq's LLM API
Analytics dashboard — visual breakdown of application status, response rate, and applications-sent trend over time
Full CRUD — add, edit, and delete applications, all scoped securely to the logged-in user
Tech stack
Frontend: React (Vite), Tailwind CSS, React Router, Recharts, Axios
Backend: Node.js, Express.js, MongoDB (Mongoose), JWT, bcrypt
AI: Groq API (Llama 3.1 8B) for resume-JD match analysis
Deployment: Vercel (frontend), Render (backend), MongoDB Atlas (database)
How the AI matching works
When a user requests a match score, the backend constructs a prompt combining the pasted resume text and the job's description, sends it to Groq's LLM API, and requests a structured JSON response containing a 0-100 match score and a list of specific skill/experience gaps. The score is saved to the application record so it persists and displays on the pipeline card.
Architecture
```
Job-Pilot/
├── server/                 # Express backend
│   ├── models/              # Mongoose schemas (User, Application)
│   ├── routes/               # auth, applications, ai routes
│   ├── middleware/          # JWT auth middleware
│   └── server.js
└── client/                 # React frontend
    ├── src/
    │   ├── pages/            # Login, Register, Dashboard, Analytics
    │   ├── components/       # MatchScoreModal, ProtectedRoute
    │   ├── context/          # AuthContext
    │   └── api/              # Axios instance with auth interceptor
```
Running locally
Backend:
```bash
cd server
npm install
# create a .env file with MONGO_URI, JWT_SECRET, GROQ_API_KEY, PORT
npx nodemon server.js
```
Frontend:
```bash
cd client
npm install
npm run dev
```
What I'd build next
Resume file upload (PDF parsing) instead of paste-only
Email reminders for follow-ups on stale applications
Browser extension to auto-capture job postings while browsing
---
Built by Revally Sripadh Goud — GitHub | LinkedIn
