# Ethad Town - Real Estate Message Inbox MVP

A production-ready system for managing WhatsApp messages in real estate. Messages are processed by AI to extract information, routed to the correct department, and reviewed by staff before saving to the database.

**Built by:** Haris

---

## 🚀 Quick Start

### Prerequisites
- Docker Desktop installed and running
- Node.js 18+ (if running locally without Docker)
- PostgreSQL 16 (optional - Docker handles this)

### Run with Docker (Recommended)

```bash
# Navigate to project root
cd d:\Ethad_town_task

# Start all services (PostgreSQL, Backend, Frontend)
docker-compose up

# Wait 30-40 seconds for services to start
# Services will be ready when you see "healthy" status
```

**Access the application:**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- Database: localhost:5432

### Run Locally (Without Docker)

```bash
# Terminal 1: Start Backend
cd backend
npm install
npm run start:dev

# Terminal 2: Start Frontend  
cd frontend
npm install
npm run dev

# Terminal 3: PostgreSQL (use Docker or local instance)
docker run -e POSTGRES_PASSWORD=postgres -p 5432:5432 postgres:16-alpine
```

---

## 🔐 Authentication

### Login Page → `http://localhost:3000/login`
**Purpose:** Staff login for dashboard access

**Test Credentials (6 Departments):**

| Department | Username | Password |
|-----------|----------|----------|
| Sales | `sales` | `password` |
| Finance | `finance` | `password` |
| Recovery | `recovery` | `password` |
| Customer Service | `service` | `password` |
| Marketing | `marketing` | `password` |
| File Transfer & Possession | `filetransfer` | `password` |

**Features:**
- ✅ JWT token-based authentication
- ✅ Secure password hashing (bcrypt)
- ✅ 24-hour token expiration
- ✅ Automatic logout when token expires
- ✅ Token stored in browser localStorage
- ✅ Protected dashboard routes

**How to test:**
1. Go to: http://localhost:3000/login
2. Enter username: `sales` and password: `password`
3. Click Login
4. Should redirect to admin dashboard
5. Click Logout to clear session

---

## 📱 Frontend - Where to Go and What to Do

### 1. **Home Page** → `http://localhost:3000`
- Welcome page with app introduction
- Overview of the system
- Links to main features

### 2. **Message Inbox** → `http://localhost:3000/inbox`
**Purpose:** Submit messages (text, voice, or image)

**What users do here:**
- Type a message in the text input box and click "Send"
- Record voice message and upload it
- Take/upload a photo with text to extract

**Behind the scenes:**
- Message sent to backend API
- AI analyzes content and determines department
- Record created in database with PENDING status
- Response shows which department it's going to

### 3. **Admin Dashboard** → `http://localhost:3000/admin/dashboard`
**Purpose:** Review and approve/reject messages

**What staff do here:**
- See all PENDING records submitted by users
- Read message content, extracted data, and AI-suggested department
- Click "Approve" to confirm and save record
- Click "Reject" if more information needed
- View history of approved/rejected records

**After approval:**
- Record status changes to APPROVED
- Ready for department to process
- Prevents reprocessing of same message

---

## 🏗️ System Architecture

```
User submits message
         ↓
   /api/inbox/text (or /voice or /image)
         ↓
  Backend processes with OpenAI
         ↓
  AI extracts data & determines department
         ↓
   Record created (PENDING status)
         ↓
  Staff reviews on /admin/dashboard
         ↓
  Staff approves or rejects
         ↓
  Record status updated (APPROVED or REJECTED)
```

---

## 🔌 API Endpoints

### Authentication
- **POST** `/api/auth/login` - Login and get JWT token
- **POST** `/api/auth/validate` - Validate JWT token
- **POST** `/api/auth/seed` - Create test users (development only)

### Message Submission
- **POST** `/api/inbox/text` - Submit text message
- **POST** `/api/inbox/voice` - Submit voice message  
- **POST** `/api/inbox/image` - Submit image with text

### Record Management
- **GET** `/api/records` - List all records with pagination
- **GET** `/api/records/:id` - Get specific record
- **POST** `/api/records/:id/approve` - Approve a record
- **POST** `/api/records/:id/reject` - Reject a record

### Health Check
- **GET** `/health` - System health status

---

## 📊 Supported Departments

Messages are automatically routed to:
- **Sales** - Property inquiries and purchase requests
- **Finance** - Payment and billing questions
- **Recovery** - Outstanding payment follow-ups
- **Customer Service** - Technical support and complaints
- **Marketing** - Promotional and campaign inquiries
- **File Transfer & Possession** - Document and possession requests

---

## 📝 Input Formats

### Text Messages
- Required: Sender name, phone, message text
- Example: "I want to buy a 2-bedroom unit in Ethad Town"

### Voice Messages
- Supported formats: MP3, WAV, M4A, OGG, WebM, FLAC
- Transcribed to text using OpenAI Whisper API
- Analyzed same as text messages

### Image Messages
- Supported formats: JPG, PNG, GIF, WebP
- Text extracted using OpenAI Vision API
- Analyzed same as text messages

---

## 🧪 Testing

### Test Authentication (Login Flow)

**On Live Frontend:**
1. Go to: https://real-estate-agent-nddi7papd-lastk6330-8749.vercel.app/login
2. Login with: `sales` / `password`
3. Should redirect to dashboard
4. Try other departments with their credentials
5. Click Logout to test logout

**Using cURL (Backend API):**

**Login:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"sales","password":"password"}'
```

**Expected response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "cmy1dl4sb0000msvck0dkiyjz",
    "username": "sales",
    "department": "SALES"
  }
}
```

**Validate Token:**
```bash
curl -X POST http://localhost:3001/api/auth/validate \
  -H "Content-Type: application/json" \
  -d '{"token":"YOUR_JWT_TOKEN_HERE"}'
```

**Test Invalid Credentials:**
```bash
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"sales","password":"wrongpassword"}'
```

Should return: `{"message":"Invalid credentials","error":"Unauthorized","statusCode":401}`

---

### Run Integration Tests
```bash
cd backend
npm run test:e2e

# Expected output:
# ✅ 24 tests passed
# ✅ All workflows verified
# ⏱️ Runs in ~20 seconds
```

### Manual Testing

**Test Text Message Flow:**
1. Go to http://localhost:3000/inbox
2. Enter: Name: "John", Phone: "+923001234567", Message: "I want to buy a property"
3. Click Send
4. See response with record ID and department
5. Go to http://localhost:3000/admin/dashboard (requires login first)
6. Find the record and click "Approve"
7. Record status changes to APPROVED

**Test Voice Message:**
1. Same as above but use the voice recorder button
2. Speak your message
3. System transcribes and processes

---

## 🗂️ Project Structure

```
ethad-town-task/
├── backend/              # NestJS backend
│   ├── src/
│   │   ├── inbox/       # Message endpoints
│   │   ├── record/      # Record management
│   │   ├── agent/       # AI routing logic
│   │   ├── voice/       # Voice processing (Whisper)
│   │   └── image/       # Image processing (Vision)
│   ├── test/
│   │   └── integration.e2e-spec.ts  # 24 integration tests
│   └── package.json
│
├── frontend/             # Next.js frontend
│   ├── app/
│   │   ├── page.tsx     # Home page (/)
│   │   ├── inbox/       # Message submission (/inbox)
│   │   └── admin/       # Staff dashboard (/admin/dashboard)
│   └── package.json
│
├── docker-compose.yml   # Multi-service orchestration
└── .env                 # Environment variables
```

---

## ⚙️ Environment Setup

The `.env` file contains:
```
# Database
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=ethad_town
DB_PORT=5432

# AI/LLM
OPENAI_API_KEY=your_api_key_here
OPENAI_MODEL=gpt-4o

# Frontend
NEXT_PUBLIC_API_URL=http://localhost:3001

# Ports
BACKEND_PORT=3001
FRONTEND_PORT=3000
```

---

## 🚨 Troubleshooting

### Services won't start in Docker
```bash
# Remove old containers and volumes
docker-compose down -v

# Rebuild everything
docker-compose build --no-cache

# Start fresh
docker-compose up
```

### Backend health check failing
- Wait 40 seconds - OpenAI initialization takes time
- Check: http://localhost:3001/health
- Should return: `{ "status": "ok", "database": "connected" }`

### Frontend shows API errors
- Ensure backend is running: http://localhost:3001/health
- Check `.env` has correct `NEXT_PUBLIC_API_URL`
- Clear browser cache

### Database connection errors
- PostgreSQL must be running (Docker handles this)
- Check password in `.env` matches docker-compose.yml
- Verify port 5432 is not in use

---

## 📋 Features Implemented

✅ Text message submission and AI routing
✅ Voice transcription (OpenAI Whisper API)
✅ Image OCR (OpenAI Vision API)
✅ Automatic department routing
✅ Staff approval/rejection workflow
✅ Database persistence (PostgreSQL + Prisma)
✅ Full integration test suite (24 tests)
✅ Docker containerization
✅ Error handling and validation
✅ Concurrent message processing
✅ **Authentication System (NEW)**
   - JWT token-based login
   - Bcrypt password hashing
   - Protected dashboard routes
   - 6 department test accounts
   - Token validation endpoints

---

## 📞 Support for Departments

| Department | Triggers | Example |
|---|---|---|
| **Sales** | "buy", "property", "unit", "plot" | "I want to purchase a 3-bed apartment" |
| **Finance** | "payment", "installment", "balance" | "What is my payment due date?" |
| **Recovery** | "unable to pay", "reschedule", "defer" | "Can I defer my payment?" |
| **Customer Service** | "water", "electricity", "complaint", "issue" | "Water supply is cut off" |
| **Marketing** | "offer", "promotion", "project", "details" | "Tell me about new projects" |

---

## 🎯 Next Steps (Future Enhancements)

- [ ] WhatsApp integration for real message input
- [ ] SMS support
- [ ] Email notifications to staff
- [ ] Advanced analytics dashboard
- [ ] Multi-language support (English + Roman Urdu)
- [ ] Bulk message processing
- [ ] Scheduled reminders for pending records

---

## 📄 License

Built for Ethad Town Real Estate. All rights reserved.

---

**Last Updated:** December 24, 2026
**Status:** Production Ready ✅
