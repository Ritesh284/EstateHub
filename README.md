# EstateHub — MERN Stack Property Management Platform

**Find Your Place. Build Your Future.**

EstateHub is a full-stack real-estate marketplace and property management platform built using the **MERN stack** (MongoDB, Express.js, React.js with Vite, and Node.js).

It connects property seekers (**Customers**), property listers (**Owners / Agents**), and platform moderators (**Admins**) through role-based dashboards, property listings, search and filtering, favourites, and direct inquiries.

---

## 1. Features

### Public Marketplace

- **Home Page:** Hero search with Buy/Rent selector, location, property type, and budget filters.
- **Properties Catalog:** Displays Admin-approved listings with search, filters, sorting, Grid/List layout, and pagination.
- **Property Details:** Image gallery, property specifications, amenities, owner/agent details, favourites, and inquiry form.
- **Authentication:** Login and registration with client-side and server-side validation and JWT authentication.
- **404 Page:** Friendly fallback page for invalid URLs.

### Customer Dashboard

- View favourites and inquiry statistics.
- Add or remove favourite properties.
- Track inquiries and owner responses.
- View inquiry status.
- Update profile information.

### Owner / Agent Dashboard

- View property statistics.
- Add, edit, and delete property listings.
- Upload multiple property images using Multer.
- New listings remain Pending until Admin approval.
- Manage customer inquiries and update their status.
- Owners can manage only their own properties.

### Admin Dashboard

- View platform-wide statistics.
- Approve or reject property listings.
- Mark approved properties as Featured.
- Manage users and filter them by role.
- View all properties and inquiries.
- Delete inappropriate listings.

---

## 2. Technology Stack

### Frontend

- React 19
- Vite 8
- JavaScript (ES Modules)
- React Router DOM
- Axios
- Lucide React
- CSS3

### Backend

- Node.js
- Express 5
- MongoDB
- Mongoose 9
- JSON Web Token (JWT)
- bcryptjs
- Multer
- dotenv
- CORS

---

## 3. Project Architecture

EstateHub follows a frontend-backend architecture.

- **Frontend:** React application responsible for the user interface.
- **Backend:** Node.js and Express REST APIs responsible for business logic and authentication.
- **Database:** MongoDB stores users, properties, favourites, and inquiries.
- **Authentication:** JWT-based authentication and role-based authorization.

### Project Structure

```text
EstateHub/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── test/
│   ├── uploads/
│   ├── .env.example
│   ├── package.json
│   └── server.js
│
├── Codezero/
│   ├── Activity-1_Architecture/
│   ├── Activity2_API_Testing/
│   ├── Activity3_Development/
│   ├── Activity4_Bug_Identification/
│   └── Activity-5_Manual-API-Testing/
│
├── Project_Screenshot/
│   ├── HomePage_01.png
│   ├── PropertiesPage_02.png
│   ├── Propertie_Detail_03.png
│   ├── Owner_Dashboard_04.png
│   └── AdminDashboard_05.png
│
├── .gitignore
└── README.md
```

---

## 4. Installation and Local Setup

### Prerequisites

- Node.js v18 or later
- MongoDB Atlas account or local MongoDB installation
- npm
- Git

### Step 1: Clone Repository

```bash
git clone https://github.com/Ritesh284/EstateHub.git
cd EstateHub
```

### Step 2: Install Backend Dependencies

```bash
cd backend
npm install
```

### Step 3: Install Frontend Dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### Step 4: Configure Environment Variables

Create a `.env` file inside the `backend` folder using `.env.example` as a reference.

Example:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

For the optional database seed script, configure:

```env
ADMIN_NAME=EstateHub Administrator
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=your_strong_admin_password
ADMIN_PHONE=your_phone_number
```

Generate a secure JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Optionally create `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

**Important:** Never upload `.env` files, passwords, database credentials, or API secrets to GitHub.

### Step 5: Configure MongoDB

1. Create a MongoDB Atlas cluster or use local MongoDB.
2. Create a database user with appropriate permissions.
3. Configure Network Access.
4. Copy the MongoDB connection string.
5. Add it to `MONGO_URI` in `backend/.env`.

### Step 6: Database Seeding (Optional)

Configure the Admin credentials in `backend/.env`, then run:

```bash
cd backend
npm run seed
```

In development mode, the seed script also creates sample Owner, Customer, and property records as implemented in the project.

### Step 7: Run the Application

**Terminal 1 — Backend**

```bash
cd backend
npm run dev
```

**Terminal 2 — Frontend**

```bash
cd frontend
npm run dev
```

Application URLs:

- Frontend: http://localhost:5173
- Backend: http://localhost:5000
- API Health: http://localhost:5000/api/health

---

## 5. API Reference

| Module | Method | Endpoint | Access |
|---|---|---|---|
| Health | GET | `/api/health` | Public |
| Auth | POST | `/api/auth/register` | Public |
| Auth | POST | `/api/auth/login` | Public |
| Auth | GET | `/api/auth/me` | Authenticated |
| Auth | PUT | `/api/auth/me` | Authenticated |
| Properties | GET | `/api/properties` | Public |
| Properties | GET | `/api/properties/mine` | Owner / Admin |
| Properties | GET | `/api/properties/:id` | Public / Authorized |
| Properties | POST | `/api/properties` | Owner / Admin |
| Properties | PUT | `/api/properties/:id` | Property Owner / Admin |
| Properties | DELETE | `/api/properties/:id` | Property Owner / Admin |
| Favourites | GET | `/api/favourites` | Authenticated |
| Favourites | POST | `/api/favourites/:propertyId` | Authenticated |
| Favourites | DELETE | `/api/favourites/:propertyId` | Authenticated |
| Inquiries | POST | `/api/inquiries` | Customer |
| Inquiries | GET | `/api/inquiries/my` | Authenticated |
| Inquiries | GET | `/api/inquiries/received` | Owner / Admin |
| Inquiries | PUT | `/api/inquiries/:id/status` | Owner / Admin |
| Admin | GET | `/api/admin/dashboard` | Admin |
| Admin | GET | `/api/admin/users` | Admin |
| Admin | GET | `/api/admin/properties` | Admin |
| Admin | GET | `/api/admin/inquiries` | Admin |
| Admin | PUT | `/api/admin/properties/:id/approve` | Admin |
| Admin | PUT | `/api/admin/properties/:id/reject` | Admin |
| Admin | DELETE | `/api/admin/properties/:id` | Admin |

---

## 6. Testing and Quality Assurance

Testing was performed at different stages to understand the application, identify bugs, verify API responses, and improve backend reliability.

### Activity 1 — Project Architecture Analysis

**Tasks performed:**

- Analyzed the actual MERN project architecture.
- Reviewed frontend and backend folder structures.
- Identified MongoDB models, API routes, controllers, and middleware.
- Studied JWT authentication and role-based access.
- Reviewed frontend-to-backend request flow.

**Outcome:** Improved understanding of the complete application architecture.

**Screenshots:** `Codezero/Activity-1_Architecture/`

### Activity 2 — Backend REST API Analysis

**Tasks performed:**

- Reviewed Authentication, Property, Favourite, Inquiry, and Admin APIs.
- Examined HTTP methods, endpoints, authentication, and authorization.
- Identified validation and security issues.
- Prepared practical API test cases.
- Reviewed expected HTTP status codes and error responses.

**Outcome:** Documented API behavior, permissions, and potential issues.

**Screenshots:** `Codezero/Activity2_API_Testing/`

### Activity 3 — Input Validation and Error Handling

**Tasks performed:**

- Reviewed frontend forms and backend validation.
- Identified weak input validation and error-handling issues.
- Examined malformed request data and repeated query parameters.
- Documented improvement recommendations.

**Outcome:** Identified areas requiring stronger validation and more consistent error responses.

**Screenshots:** `Codezero/Activity3_Development/`

### Activity 4 — Bug Fixing and Regression Testing

Based on earlier analysis, improvements were implemented in the actual backend source code.

**Files modified:**

| File | Improvement |
|---|---|
| `backend/routes/inquiryRoutes.js` | Restricted inquiry creation to Customer users. |
| `backend/controllers/propertyController.js` | Corrected Admin property listing behavior and improved input validation. |
| `backend/middleware/errorMiddleware.js` | Improved malformed JSON and oversized request body error handling. |
| `backend/test/apiValidation.test.js` | Added regression tests for the identified issues. |

**Regression Test Command:**

```bash
node --test backend/test/apiValidation.test.js
```

**Actual Test Results:**

| Test Case | Result |
|---|---|
| Inquiry creation authorization | Passed |
| Owner and Admin property access | Passed |
| Invalid input validation | Passed |
| Malformed and oversized JSON handling | Passed |

**Total: 4 tests passed, 0 failed.**

JavaScript syntax checks were also executed successfully for the modified files and test file.

**Outcome:** Confirmed the targeted backend fixes through regression testing.

**Screenshots:** `Codezero/Activity4_Bug_Identification/`

### Activity 5 — Manual API Testing

Manual API testing was performed against the local backend application.

**Testing covered:**

- API health and database connectivity.
- Property listing, searching, filtering, and pagination.
- Authentication and login validation.
- Customer and Owner role-based access.
- Favourite API access and invalid property IDs.
- Inquiry API access and authorization.
- Admin endpoint access restrictions.
- Invalid IDs, missing fields, and malformed JSON.
- HTTP status codes and error responses.

**Observed Results:**

- API health check returned HTTP 200.
- MongoDB-backed read operations were successful.
- Invalid requests returned expected error responses.
- Unauthorized role access was rejected.
- Malformed JSON returned HTTP 400.
- The executed manual checks matched their expected results.

**Testing Limitations:**

Successful data-changing operations such as valid registration, inquiry creation, favourite addition/removal, property creation/update/deletion, and Admin moderation were not performed during this test session because a separate test database was not available.

These operations require additional end-to-end testing before production deployment.

**Outcome:** Verified the tested API responses, validation behavior, and role-based access restrictions.

**Screenshots:** `Codezero/Activity-5_Manual-API-Testing/`

---

## 7. AI-Assisted Development Experience — Code0

The **Code0 VS Code Extension** was used during the assessment for code analysis, debugging assistance, implementation, and testing.

### Development Activities

| Activity | Code0 Task | Outcome |
|---|---|---|
| Activity 1 | Project architecture analysis | Understood the MERN architecture and request flow. |
| Activity 2 | REST API analysis | Reviewed API endpoints, permissions, and potential issues. |
| Activity 3 | Validation and error handling analysis | Identified validation weaknesses and error-handling issues. |
| Activity 4 | Bug fixing and regression testing | Implemented backend improvements and added regression tests. |
| Activity 5 | Manual API testing | Verified API responses and authorization behavior. |

### How AI Assistance Helped

- Helped understand unfamiliar source code and project files.
- Assisted in identifying potential bugs and security issues.
- Helped review API behavior and input validation.
- Assisted in implementing targeted backend fixes.
- Helped prepare regression tests and organize testing results.

### Independent Verification

AI-generated suggestions and code changes were not treated as automatically correct.

Verification was performed through:

- Reviewing modified source files.
- Running JavaScript syntax checks.
- Executing regression tests.
- Performing manual API requests.
- Reviewing Git changes before committing.
- Checking the final GitHub repository.

The development process focused on understanding the implemented changes and verifying the results rather than relying only on generated code.

---

## 8. Project Screenshots

The following screenshots show the actual EstateHub application interface.

### 1. Home Page

![EstateHub Home Page](Project_Screenshot/HomePage_01.png)

### 2. Properties Page

![EstateHub Properties Page](Project_Screenshot/PropertiesPage_02.png)

### 3. Property Details Page

![EstateHub Property Details](Project_Screenshot/Propertie_Detail_03.png)

### 4. Owner Dashboard

![EstateHub Owner Dashboard](Project_Screenshot/Owner_Dashboard_04.png)

### 5. Admin Dashboard

![EstateHub Admin Dashboard](Project_Screenshot/AdminDashboard_05.png)

---

## 9. Code0 Development Evidence

Screenshots from the Code0 development activities are available in the repository.

| Activity | Evidence Folder |
|---|---|
| Activity 1 — Architecture Analysis | `Codezero/Activity-1_Architecture/` |
| Activity 2 — API Analysis | `Codezero/Activity2_API_Testing/` |
| Activity 3 — Validation Analysis | `Codezero/Activity3_Development/` |
| Activity 4 — Bug Fixing | `Codezero/Activity4_Bug_Identification/` |
| Activity 5 — Manual API Testing | `Codezero/Activity-5_Manual-API-Testing/` |

---

## 10. Known Limitations

- Property images are stored locally in `backend/uploads/`. Cloudinary or S3 integration is needed for suitable cloud deployments.
- Email notifications for inquiries and listing approvals are not integrated.
- Password reset through email is not included.
- Successful data-changing API operations require additional end-to-end testing.

---

## 11. Security Notes

- Passwords are hashed using bcryptjs.
- Password fields are excluded from database queries by default.
- JWT authentication protects private API routes.
- Server-side role authorization restricts Customer, Owner, and Admin operations.
- Owner-level checks prevent unauthorized management of another owner's properties.
- Image uploads have file type and size validation.
- Environment variables and local uploaded files are excluded through `.gitignore`.

---

## 12. Future Improvements

- Cloudinary or Amazon S3 image storage.
- Email notifications.
- Password reset functionality.
- More automated integration and end-to-end tests.
- Production deployment with secure environment configuration.

---

## 13. GitHub Repository

**Repository:** https://github.com/Ritesh284/EstateHub

---

## Author

**Ritesh Wagh**

Computer Science and Design Engineering

MERN Stack Developer