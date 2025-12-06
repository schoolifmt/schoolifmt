# Copilot Instructions for School Information Platform

## Project Overview
A modern school information platform where teachers post announcements in the admin dashboard and students view school updates. Focus on contemporary UI/UX with smooth animations and clean design (minimal colors, modern aesthetic).

## Architecture Overview

### Tech Stack (Actual Implementation)
- **Frontend**: Vanilla HTML/CSS/JavaScript (simple, no build tool needed)
- **Backend**: Python Flask web framework
- **Database**: SQLite (file-based, no server needed)
- **Authentication**: JWT tokens with bcrypt password hashing
- **UI**: Pure CSS3 with smooth animations (fade-in, slide, hover effects)

### Project Structure
```
schoolifmt/
├── app.py                    # Flask main app with all API routes
├── templates/
│   ├── index.html           # Student view (public, read-only)
│   └── admin.html           # Teacher dashboard (auth required)
├── css/style.css            # All styles including animations
├── js/
│   ├── script.js            # Student page - fetch & display announcements
│   └── admin.js             # Teacher page - CRUD operations
├── requirements.txt         # Python dependencies
└── school_info.db          # SQLite database (auto-created on first run)
```

### Key Components
1. **Student Portal** (`templates/index.html`)
   - Read-only announcement grid display
   - Category filters (notice/event/news)
   - Smooth fade-in animations on card load
   - Relative time display ("2 hours ago")
   
2. **Teacher Dashboard** (`templates/admin.html`)
   - Form to create announcements (title, category, content)
   - List of teacher's published announcements
   - Delete functionality with confirmation
   - Requires authentication (localStorage token)
   
3. **Backend API** (`app.py`)
   - `/api/announcements` GET - fetch all public announcements
   - `/api/announcements` POST - create announcement (auth required)
   - `/api/announcements/<id>` DELETE - remove announcement (auth required)
   - `/api/auth/login` - authenticate teacher, return JWT token
   - `/api/auth/register` - register new teacher account

## Design Principles
- **Minimalist color palette**: White backgrounds (#f8f9fa), dark text (#333), blue accent (#3498db)
- **Smooth animations**: CSS3 keyframes (@keyframes slideInUp, slideInDown, fadeIn) - ~0.5s duration
- **Modern typography**: System fonts (-apple-system, BlinkMacSystemFont), clear hierarchy, generous whitespace
- **Responsive grid**: `grid-template-columns: repeat(auto-fill, minmax(350px, 1fr))` for card layouts
- **Hover effects**: `transform: translateY(-4px)` for cards, `box-shadow` for depth
- **No dated patterns**: Avoid neon colors, heavy gradients (subtle linear-gradient only), crowded layouts

## Critical Patterns & Workflows

### Frontend Data Flow
1. JavaScript fetches from `/api/announcements` on page load
2. Response JSON converted to DOM elements with `innerHTML`
3. Filter buttons update `currentFilter` variable and re-render filtered data
4. All HTML escaping done via `textContent` assignment before `innerHTML`

### Backend API Design
- All requests return JSON: `{data}` for success or `{error: "message"}` for errors
- POST/DELETE endpoints check `Authorization: Bearer <token>` header
- Database queries use parameterized statements `cursor.execute(..., (params,))` to prevent SQL injection
- Row objects accessed like dicts: `row['column_name']` (thanks to sqlite3.Row factory)

### Authentication Flow
1. Teacher enters credentials in form (future: add login page at `/login`)
2. POST to `/api/auth/login` returns JWT token
3. Frontend stores token in `localStorage.setItem('teacher_token', token)`
4. Subsequent API calls include `Authorization: Bearer <token>` header
5. Backend validates token (basic check - should add `jwt.decode()` verification in production)

### Database Schema
- **announcements**: id (PK), title, content, category, author, created_at, updated_at
- **teachers**: id (PK), username (unique), password (hashed), name, created_at
- SQLite file `school_info.db` auto-created on first app run via `init_db()`

## Development Workflow

### Running Locally
```bash
# Setup (one-time)
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt

# Run app
python app.py
# Server starts at http://localhost:5000
# Auto-creates school_info.db on first run
```

### Testing Workflow
1. **Manual testing**: Open http://localhost:5000 (student page)
2. **API testing**: Use curl or Postman to test endpoints
3. **Database inspection**: Use DB browser or `sqlite3 school_info.db`

### Common Development Tasks
- **Add new category**: Update both JS `getCategoryName()` function and database validation
- **Change colors**: Edit CSS color variables (currently #3498db, #e74c3c, #f8f9fa) - main palette in `.filter-btn`, `.btn-primary`, `body` rules
- **Modify animation timing**: Adjust `0.5s`, `0.3s` durations in CSS transitions and keyframes
- **Add teacher-only features**: Wrap in `if (token) { ... }` or check auth header in backend

## Important Implementation Details

### Frontend Peculiarities
- **No build tool**: Direct script imports via `<script src="/js/script.js"></script>` in HTML
- **No frontend framework**: Pure DOM manipulation with `document.createElement()`, `.innerHTML`
- **CORS enabled**: Flask app imports `CORS(app)` to allow cross-origin requests
- **Token storage**: Simple `localStorage` (not secure - for dev only; use httpOnly cookies in production)
- **Date formatting**: Custom `formatDate()` function converts ISO timestamps to relative times ("2 hours ago")

### Backend Peculiarities
- **Flask template rendering**: `render_template('index.html')` serves HTML; Flask doesn't modify page content
- **Database format**: Returns ISO 8601 timestamps (e.g., "2024-12-06 14:30:00") which JS `new Date()` parses automatically
- **Password hashing**: Uses `werkzeug.security` (not bcrypt) for simplicity
- **JWT secret key**: `app.config['SECRET_KEY']` must be changed in production (currently placeholder)
- **No request validation**: Form data trusted from client; add proper validation in production

## Extending the App

### Adding Features
1. **Search**: Add form input, filter announcements in JS before `.innerHTML`
2. **Comments**: Create `comments` table, fetch related comments in GET `/api/announcements/<id>`
3. **Email notifications**: Use `smtplib` to send on `POST /api/announcements`
4. **Markdown support**: Render markdown (js library `marked.js`) instead of plain text
5. **Teacher login page**: Create `/login` route, POST credentials, store returned token

### Testing Workflow
- Add test announcements via teacher dashboard
- Verify filters show/hide correct categories
- Test API directly: `curl http://localhost:5000/api/announcements`
- Inspect browser console for JS errors

## File Reference Guide
- **Routes & API**: All in `app.py` (Flask routes start ~line 60)
- **Student display logic**: `js/script.js` - `displayAnnouncements()`, `createAnnouncementCard()`
- **Teacher CRUD logic**: `js/admin.js` - `publishAnnouncement()`, `deleteAnnouncement()`, `loadPublishedAnnouncements()`
- **Card styling**: `css/style.css` - `.announcement-card` class (~line 150)
- **Animations**: `css/style.css` - `@keyframes` definitions (~line 290)
