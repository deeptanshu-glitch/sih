# NAWI (OIML R76) Test Report Automation System — Technical Documentation

## Member 6: Security, Attachments & Documentation Engine

This documentation details the system architecture, authentication mechanism, MongoDB schema reference, file attachment system, admin rule configuration studio, deployment guide, and developer onboarding instructions.

---

## 1. System Architecture

The NAWI (OIML R76-1:2006) Test Report Automation System is structured into modular layers designed for multi-member integration:

```
                  ┌──────────────────────────────────────────────┐
                  │          React 19 + Vite Frontend            │
                  │   (AuthContext, Login/Signup, Layout, UI)    │
                  └──────────────────────┬───────────────────────┘
                                         │ HTTP / REST API (JWT)
                                         ▼
                  ┌──────────────────────────────────────────────┐
                  │            Express 5 Backend API             │
                  │ (app.js, Auth, Attachments, Rules, Reports)  │
                  └──────┬───────────────────────┬───────────────┘
                         │                       │
           ┌─────────────▼─────────────┐   ┌─────▼─────────────────────────┐
           │      MongoDB / Mongoose   │   │     File Attachment Storage   │
           │ (Users, Attachments,      │   │  (LocalStorageService /      │
           │  RuleConfig, Evaluations) │   │   uploads/attachments/)       │
           └───────────────────────────┘   └───────────────────────────────┘
```

### Key Subsystems:
1. **Frontend Architecture**: Built using React 19, Vite, and TailwindCSS. Uses centralized `AuthContext` for JWT state persistence and permission validation.
2. **Backend API Service**: Node.js & Express API with security headers (Helmet), CORS, rate-limiting, and central error handling.
3. **Database Layer**: MongoDB with Mongoose ODM modeling users, evaluation sessions, instruments, manufacturers, attachments, and rule configurations.
4. **Security & Authorization**: JWT token authentication with bcrypt password hashing and reusable role-based authorization middleware (`admin`, `reviewer`, `engineer`).
5. **File Attachment Engine**: Reusable `LocalStorageService` abstraction supporting safe unique filenames, MIME type/size validation, path traversal defense, and MongoDB metadata linkage.
6. **Statutory Rule Engine**: Database-driven OIML R76-1:2006 metrological rule configuration module editable by administrators.

---

## 2. Authentication & Authorization Flow

### User Roles
Allowed statutory roles:
- **`admin`**: Full system governance, RuleConfig management, administrative oversight.
- **`reviewer`**: Final approving authority, report reviewer, digital signature issuer.
- **`engineer`**: Test execution officer, observation data entry, evaluation workflows. (Mapped interchangeably with `evaluator` for full backwards compatibility).

### Auth Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/signup` | Public | Register new user account. Role is strictly forced to `engineer`. |
| `POST` | `/api/auth/login` | Public | Authenticates credentials, returns signed JWT token & user object. |
| `GET` | `/api/auth/me` | Authenticated | Retrieves current authenticated user profile. |

### JWT Session Handling
1. **Payload**: Contains `userId`, `email`, and `role`. Password hashes and sensitive credentials are never stored in JWT payloads.
2. **Header Format**: `Authorization: Bearer <token>`
3. **Environment Variables**:
   - `JWT_SECRET`: Secret key for token signing (min 32 characters).
   - `JWT_EXPIRES_IN`: Expiration duration (default: `24h`).

---

## 3. MongoDB Schemas Reference

### User Schema (`User.js`)
Owned exclusively by Member 6:
```javascript
{
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['admin', 'reviewer', 'engineer'], default: 'engineer' },
  name: { type: String, default: '' },
  organization: { type: String, default: '' },
  designation: { type: String, default: '' },
  createdAt: Date,
  updatedAt: Date
}
```

### Attachment Schema (`Attachment.js`)
```javascript
{
  evaluationId: { type: Schema.Types.ObjectId, ref: 'Evaluation', required: true, index: true },
  originalName: { type: String, required: true },
  storedFilename: { type: String, required: true, unique: true },
  filePath: { type: String, required: true },
  mimeType: { type: String, required: true },
  size: { type: Number, required: true },
  type: { type: String, enum: ['photo', 'nameplate', 'seal', 'diagram', 'document'], default: 'photo' },
  caption: { type: String, default: '' },
  uploadedBy: { type: String, required: true },
  uploadedAt: { type: Date, default: Date.now }
}
```

### RuleConfig Schema (`RuleConfig.js`)
```javascript
{
  ruleId: { type: String, required: true, unique: true, uppercase: true },
  oimlReference: { type: String, required: true },
  ruleVersion: { type: String, default: 'R76-1:2006' },
  testType: { type: String, required: true },
  accuracyClass: { type: String, enum: ['I', 'II', 'III', 'IIII', 'ALL'], default: 'ALL' },
  description: { type: String },
  limits: { type: Schema.Types.Mixed, default: {} },
  mpeTable: [
    {
      loadRangeMinE: Number,
      loadRangeMaxE: Number,
      mpeInE: Number
    }
  ],
  active: { type: Boolean, default: true }
}
```

---

## 4. File Upload Architecture

```
[ Client / Browser ] 
        │
        │  POST /api/evaluations/:evaluationId/attachments (Multipart / Multer)
        ▼
[ Express Router & Auth Guard ]
        │
        ▼
[ AttachmentStorageService ] ──► Validates Size & MIME Type ──► Generates Safe Filename ──► Writes to disk (/uploads/attachments/)
        │
        ▼
[ MongoDB Metadata ] ──► Stores Attachment Document ──► Updates Evaluation.attachments Array
```

### File Security & Validation Controls:
- **Unique Storage Filenames**: Files are saved as `att_<timestamp>_<hex16>.<ext>` to prevent overwriting or guessing.
- **Allowed MIME Types**: `image/jpeg`, `image/png`, `image/webp`, `application/pdf`, `application/docx`.
- **Max File Size**: Configurable limit (default: 10MB).
- **Path Traversal Prevention**: Sanitizes file paths using `path.normalize` and verifies path prefixes against root upload directory.

---

## 5. Admin Rule Configuration Studio

The Admin Rule-Config Studio enables non-developer administrators to update statutory OIML R76 MPE limits and classification thresholds without altering application source code.

### Endpoints

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/compliance/rules` | Authenticated | List all statutory rule configurations. |
| `GET` | `/api/compliance/rules/:ruleId` | Authenticated | Get detailed rule configuration by rule ID. |
| `POST` | `/api/compliance/rules` | Admin Only | Create new statutory rule configuration. |
| `PUT` | `/api/compliance/rules/:ruleId` | Admin Only | Edit MPE limits and description for a rule. |
| `DELETE` | `/api/compliance/rules/:ruleId` | Admin Only | Remove a rule configuration. |

---

## 6. Deployment Guide

### Environment Variables (.env)
Create `backend/.env`:
```ini
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb://127.0.0.1:27017/nawi_db
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:5173
JWT_SECRET=super_secret_jwt_key_min_32_characters_long
JWT_EXPIRES_IN=24h
UPLOAD_DIR=./uploads/attachments
MAX_FILE_SIZE_MB=10
```

---

## 7. Developer Quickstart Guide

### Prerequisites
- Node.js v18 or higher
- MongoDB (local or MongoDB Atlas)

### Step 1: Clone & Checkout Branch
```bash
git checkout deeptanshu
```

### Step 2: Install Backend Dependencies & Start Server
```bash
cd backend
npm install
npm start
```
*Backend runs at `http://localhost:5000`*

### Step 3: Start Frontend Dev Server
```bash
cd ../frontend
npm install
npm run dev
```
*Frontend runs at `http://localhost:5173`*

### Step 4: Run Backend Integration Test Suite
```bash
cd ../backend
npm test
```
*Runs all 7 Jest test suites covering authentication, attachments, rule configuration, calculations, master data, and reports.*
