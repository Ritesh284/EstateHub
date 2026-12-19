# EstateHub — MERN Stack Property Management Platform

**Find Your Place. Build Your Future.**

EstateHub is a full-stack real-estate marketplace and property management platform built with the **MERN stack** (MongoDB, Express.js, React.js with Vite, and Node.js). It connects property seekers (**Customers**), listers (**Owners / Agents**), and platform moderators (**Admins**) through role-based dashboards, verified listings, real-time filtering, favourites, and direct inquiries.

---

## Features

### Public Marketplace
- **Home Page**: Hero search with Buy/Rent selector, location, property type, and budget filters; Featured & Recently Added properties loaded from MongoDB; Why Choose EstateHub; How It Works; Testimonials; and responsive footer.
- **Properties Catalog**: Shows **only Admin-approved** listings with search by location, Buy/Rent, property type, min/max price, bedrooms, bathrooms, sorting (newest, price low-to-high, price high-to-low), Grid/List layout toggle, and pagination synced with URL query parameters.
- **Property Details**: Interactive image gallery, full specifications, description, amenities, owner/agent details, favourite toggle, direct inquiry form, and similar properties.
- **Authentication**: Clean Login & Registration pages with client + server validation, JWT auth, password visibility toggle, and strict role selection (`Customer` or `Owner / Agent` only — `Admin` cannot be registered publicly).
- **404 Page**: Friendly fallback route for invalid URLs.

### Role-Based Dashboards
1. **Customer Dashboard** (`/dashboard/customer`):
   - Live overview metrics (favourites, total inquiries, pending replies, responded inquiries)
   - Saved Favourites management (view/remove)
   - My Inquiries with owner responses & statuses
   - Profile management (update name & phone)
2. **Owner / Agent Dashboard** (`/dashboard/owner`):
   - Live database statistics (Total, Approved, Pending, Rejected, Total Inquiries)
   - Full property CRUD (Add, Edit, Delete with confirmation modal)
   - Multi-image uploads via Multer (JPG, JPEG, PNG, WEBP, up to 5 MB each)
   - New listings automatically start as **Pending** until approved by Admin
   - Owners can only manage their own properties
   - Manage received customer inquiries (update status & add response note)
   - Profile management
3. **Admin Dashboard** (`/dashboard/admin`):
   - Live platform statistics (Total users, customers, owners, properties, pending, approved, rejected, total inquiries)
   - Pending Approval Queue with one-click Approve (plus Featured toggle) and Reject with optional reason
   - Delete inappropriate listings (cascades cleanup of favourites, inquiries, and local uploads)
   - Users directory with role filtering
   - Platform-wide Inquiries oversight

---

## Technology Stack

**Frontend**
- React 19 + Vite 8
- JavaScript (ES Modules)
- React Router DOM
- Axios (with JWT request interceptor)
- Lucide React icons
- Modular responsive CSS3 (`src/styles/index.css`)

**Backend**
- Node.js + Express 5
- MongoDB (Atlas or local MongoDB) + Mongoose 9
- JWT (`jsonwebtoken`) authentication
- `bcryptjs` password hashing
- `multer` image uploads (local disk storage)
- `dotenv` & `cors`

---

## Project Structure

```text
EstateHub/
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   └── images/              # Curated sample architectural photos
│   ├── src/
│   │   ├── components/          # BrandLogo, Navbar, Footer, PropertyCard, Modals, etc.
│   │   ├── context/             # AuthContext, ToastContext
│   │   ├── hooks/               # Re-exported hooks
│   │   ├── layouts/             # PublicLayout, DashboardLayout
│   │   ├── pages/               # Home, Properties, Details, Login, Register, Dashboards, 404
│   │   ├── services/            # Axios client & formatting helpers
│   │   ├── styles/              # Complete design system CSS
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/
│   ├── config/
│   │   └── db.js                # MongoDB connection handler
│   ├── controllers/             # Auth, Property, Favourite, Inquiry, Admin logic
│   ├── middleware/              # authMiddleware, uploadMiddleware, errorMiddleware
│   ├── models/                  # User, Property, Inquiry, Favourite Mongoose schemas
│   ├── routes/                  # Express routers mounted under /api/*
│   ├── utils/                   # generateToken, validators, seed.js
│   ├── uploads/                 # Multer uploaded property images (gitignored)
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── .gitignore
└── README.md
```

---

## Installation & Local Setup

### Prerequisites
- **Node.js** v18+ (tested with v24.14.0)
- **MongoDB Atlas** account **or** local MongoDB service running on port `27017`

### 1. Install Dependencies
```bash
# Backend
cd backend
npm install

# Frontend (in a new terminal)
cd frontend
npm install
```

### 2. Configure Environment Variables

Copy the example file in `backend/`:
```bash
cd backend
cp .env.example .env
```
Edit `backend/.env` and configure:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/estatehub?retryWrites=true&w=majority
JWT_SECRET=<your_long_random_secret>
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173

# Used ONLY by backend/utils/seed.js
ADMIN_NAME=EstateHub Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=CHANGE_ME_STRONG_PASSWORD
ADMIN_PHONE=+1 555 010 0001
```

Generate a strong `JWT_SECRET` using Node:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Optionally copy `frontend/.env.example` to `frontend/.env` (defaults to `http://localhost:5000/api`):
```env
VITE_API_URL=http://localhost:5000/api
```

---

## MongoDB Atlas Configuration

1. Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create a free M0 cluster.
2. Under **Database Access**, create a database user with Read/Write permissions.
3. Under **Network Access**, allow your IP address (or `0.0.0.0/0` temporarily for dev testing).
4. Click **Connect → Drivers → Node.js** and copy the connection string into `backend/.env` as `MONGO_URI`.
5. Replace `<password>` with your database user password and add `/estatehub` before `?retryWrites=...`.

---

## Admin Setup & Database Seeding

Admin accounts can **never** be created through public registration. Run the secure server-side seed script after setting `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env`:

```bash
cd backend
npm run seed
```

In development mode (`NODE_ENV !== 'production'`), the script is idempotent and also seeds:
- Your configured **Admin** account (from `backend/.env`)
- A sample **Owner / Agent** account (`owner@estatehub.local`)
- A sample **Customer** account (`customer@estatehub.local`)
- 8 sample property listings (7 approved, 1 pending for testing moderation), 1 favourite, and 1 inquiry

---

## Running the Application

Start both servers in separate terminals:

**Terminal 1 — Backend API (`http://localhost:5000`)**
```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend App (`http://localhost:5173`)**
```bash
cd frontend
npm run dev
```

Verify the API health endpoint at: `http://localhost:5000/api/health`

---

## API Reference

### Health
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/health` | Public | API & database connectivity status |

### Authentication
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/auth/register` | Public | Register `customer` or `owner` (blocks `admin`) |
| POST | `/api/auth/login` | Public | Authenticate & return JWT |
| GET | `/api/auth/me` | Private | Get signed-in user profile |
| PUT | `/api/auth/me` | Private | Update user name and phone |

### Properties
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/properties` | Public | List approved properties with filters, sort, pagination |
| GET | `/api/properties/mine` | Owner / Admin | List signed-in owner's properties & stats |
| GET | `/api/properties/:id` | Public (approved) / Owner / Admin | Get full property details + similar homes |
| POST | `/api/properties` | Owner / Admin | Create property (`multipart/form-data`, starts Pending) |
| PUT | `/api/properties/:id` | Property Owner / Admin | Edit property details & manage images |
| DELETE | `/api/properties/:id` | Property Owner / Admin | Delete property + related records |

### Favourites
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/favourites` | Private | List saved favourite properties |
| POST | `/api/favourites/:propertyId` | Private | Add property to favourites |
| DELETE | `/api/favourites/:propertyId` | Private | Remove property from favourites |

### Inquiries
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/inquiries` | Private | Send inquiry on an approved property |
| GET | `/api/inquiries/my` | Private | View inquiries sent by current user |
| GET | `/api/inquiries/received` | Owner / Admin | View inquiries received for owner's listings |
| PUT | `/api/inquiries/:id/status` | Inquiry Owner / Admin | Update status (`pending`, `responded`, `closed`) & note |

### Admin
| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/admin/dashboard` | Admin | Live platform metrics & recent queues |
| GET | `/api/admin/users` | Admin | List all users (optional `?role=` filter) |
| GET | `/api/admin/properties` | Admin | List all properties (optional `?status=` filter) |
| GET | `/api/admin/inquiries` | Admin | List all platform inquiries |
| PUT | `/api/admin/properties/:id/approve` | Admin | Approve listing (optional `{ featured: boolean }`) |
| PUT | `/api/admin/properties/:id/reject` | Admin | Reject listing (optional `{ reason: string }`) |
| DELETE | `/api/admin/properties/:id` | Admin | Delete listing & clean up related data |

---

## Image Storage (Local vs. Cloudinary)

By default, uploaded images are validated (type & size) and saved locally to `backend/uploads/`, then served from `http://localhost:5000/uploads/<filename>`.

To switch to **Cloudinary** for cloud deployments:
1. Install `cloudinary` in `backend/`.
2. Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` to `backend/.env`.
3. Replace Multer `diskStorage` with memory storage and stream validated buffers to `cloudinary.uploader.upload_stream`, storing the returned `secure_url` strings in `property.images`. The frontend `resolveImageUrl()` helper already supports full `https://` URLs.

---

## Testing Checklist

1. Check `GET http://localhost:5000/api/health` returns `"database": "connected"`.
2. Register a Customer account and confirm `role: "admin"` cannot be selected or submitted.
3. Register an Owner/Agent account and submit a new property with multiple images.
4. Confirm the new property has **Pending** status and does **not** appear on `/properties`.
5. Sign in as Admin (`/login`) using credentials from `backend/.env`, open **Admin Dashboard**, and approve the property.
6. Confirm the approved property now appears publicly on `/properties`.
7. As Customer, favourite the property, send an inquiry, and verify it appears in **Customer Dashboard**.
8. As Owner, respond to the inquiry with a status update and note.
9. As Customer, verify the updated inquiry status and note appear in **My Inquiries**.
10. Build frontend (`cd frontend && npm run build`) and check linting (`npm run lint`).

---

## Screenshots

Add screenshots of your running deployment here:
- `Home Page` — Hero search, Featured & Recently Added properties
- `Properties Catalog` — Filters, Grid/List toggle, pagination
- `Property Details` — Image gallery & Contact Owner sidebar
- `Customer Dashboard` — Saved favourites & inquiry tracking
- `Owner Dashboard` — Listing CRUD, multi-image uploads & inquiry replies
- `Admin Dashboard` — Platform metrics & approval workflow

---

## Known Limitations

- Local disk uploads in `backend/uploads/` are suited for development; configure Cloudinary or S3 for ephemeral cloud hosting.
- Email notifications for inquiry replies and listing approvals are not integrated yet (in-app status tracking is implemented).
- Password reset via email token is not included in this release.

---

## Security Notes

- Passwords are hashed with `bcryptjs` (salt rounds: 10) and excluded from queries by default (`select: false`).
- All secrets live in `backend/.env` (excluded via `.gitignore`).
- Admin access is strictly enforced on the server via `authorize('admin')` middleware.
- Owner-level checks prevent one owner from editing, deleting, or updating inquiries on another owner's listing.
- Image uploads validate both MIME type and file extension with a 5 MB per-file cap.
