# Invoice Processor: Gemini LLM Extraction & Review

An assessment project demonstrating an end-to-end workflow for **uploading invoices (PDF/Image), extracting structured data using a Large Language Model (LLM), persisting the results to a database, and providing a minimal interface for human review and correction.**

---

## Features

### Core Minimum Viable Product (MVP)

- **File Handling:** Upload invoices (`PDF`, `JPG`, `PNG`) with a 10MB file size limit.
- **LLM Extraction:** Utilizes the **Gemini 2.0 Flash** model for **schema-guided extraction** of key invoice fields (number, supplier, dates, totals, and line items).
- **Persistence:** Store the structured invoice data and the raw LLM JSON output in **MongoDB**.
- **User Interface:** Minimal **React/MUI** interface to review, edit, and save the extracted data.
- **API:** Full RESTful API for invoice upload, listing, detail retrieval, and data updates, protected by **JWT Authentication**.

### Extended / Stretch Goals (Some Implemented)

- **Authentication:** JWT-based user authentication and route protection.
- **Rate Limiting:** Global and endpoint-specific rate limiting to protect the API.
- **Robust Extraction Logic:** Specific LLM prompt instructions to filter out non-invoice-related text inputs.

---

## Architecture & Tech Stack

The application follows a standard **Monolithic** architecture, separated into a client-side frontend and a server-side backend.

**Frontend (Client):**

- **Framework:** React, Vite
- **UI:** Material-UI (MUI)
- **File Upload:** React Dropzone

**Backend (Server):**

- **Runtime:** Node.js, Express.js
- **Database:** MongoDB (using Mongoose for schema management)
- **AI/LLM:** **Gemini API** (`gemini-2.0-flash` model)
- **Authentication:** JWT, `bcryptjs`
- **Utility:** `multer` for file upload, `express-rate-limit`

---

## Data Model

The data is persisted in MongoDB via Mongoose. All models include standard `timestamps` and link back to the `User` who created them via the `createdBy` field.

### 1. User Model (`UserModel`)

Handles user authentication and authorization. Passwords are **hashed** using `bcryptjs`.

| Field                   | Type                         | Description                                   |
| :---------------------- | :--------------------------- | :-------------------------------------------- |
| `firstName`, `lastName` | `String`                     | User's names.                                 |
| `email`                 | `String`                     | Unique, validated email (used for login).     |
| `phone`                 | `String`                     | User's contact number.                        |
| `password`              | `String`                     | Hashed password (field is `select: false`).   |
| `role`                  | `String` (`USER` \| `ADMIN`) | Defines user access level, default is `USER`. |

### 2. Invoice Model (`Invoice`)

Stores the main document and the extracted header-level data.

```ts
Invoice {
  _id: ObjectId;
  status: 'UPLOADED' | 'EXTRACTED' | 'NEEDS_REVIEW' | 'SAVED';
  filePath: string; // Path to the uploaded file
  supplierName: string | null;
  invoiceNumber: string | null;
  invoiceDate: string | null;
  currency: string; // Default is "INR"
  subtotal: number | null;
  total: number | null;
  rawLLMJson: Object; // Stores the raw LLM output for audit/debug
  createdBy: ObjectId; // Refers to the User model
  // Virtual Field: lineItems (for fetching associated LineItem documents)
}
```

### 3. LineItem Model (`LineItem`)

Stores the detailed, often repeated, transactional items found within the invoice.

```ts
LineItem {
  _id: ObjectId;
  invoiceId: ObjectId; // Refers to the Invoice model (Foreign Key)
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  createdBy: ObjectId; // Refers to the User model
}
```

---

## Setup & Environment

### Prerequisites

- Node.js (v18+)
- npm
- MongoDB URI (local or Atlas)
- **Gemini API Key**

### Backend Setup

1. **Clone and Navigate:**

```bash
git clone https://github.com/DeeptiranjanSwain79/inhousen-assesment.git
cd backend
```

2. **Install Dependencies:**

```bash
npm install
```

3. **Configure Environment:** Create a file named `.env` in the `backend/` directory:

```env
PORT = 5000

DB_URI = "Mongo Connection String"

JWT_SECRET = "JWT Secret"

JWT_EXPIRE = "1d" // 1 day

API_VERSION = "v1"

SECRET_KEY = "encryption key for response

GEMINI_API_KEY = "GEMINI API KEY"

# Firebase For Document upload
FB_APIKEY="test"
FB_AUTHDOMAIN="test"
FB_PROJECTID="test"
FB_STORAGEBUCKET="test"
FB_MESSAGINGSENDERID="test"
FB_APPID="test"
FB_MEASUREMENTID="test"
```

4. **Run Server:** The server will run on the configured `PORT` (e.g., `http://localhost:5000`).

```bash
npm run dev
```

### Frontend Setup

1. **Navigate:**

```bash
cd frontend
```

2. **Install Dependencies:**

```bash
npm install
```

3. **Start Client:** The application will run on the default Vite port (e.g., `http://localhost:5173`).

```bash
npm run dev
```

---

## Usage

1. **Register/Login:** Navigate to `/register` or `/login` to create an account or sign in. **Authentication is required** for all invoice operations.
2. **Upload:** Use the interface on the home/invoices page to upload a new invoice file.
3. **Processing:** The invoice is uploaded, and the backend synchronously calls the Gemini LLM for extraction, saving the results to MongoDB under your user ID.
4. **Review:** View the list of invoices on the `/invoices` page. Click on an invoice to view and check the extracted data.
5. **Edit & Save:** Correct any erroneous data and use the 'Save' button to execute the **PATCH** update to the record in the database.

---

## API Endpoints

The base API URL is `http://localhost:<PORT>/api/v1`.

### Authentication Routes (`/auth`)

| Method   | Endpoint           | Protection            | Description                          |
| :------- | :----------------- | :-------------------- | :----------------------------------- |
| `POST`   | `/auth/register`   | None                  | Create a new user account            |
| `POST`   | `/auth/login`      | None                  | Authenticate user and receive JWT    |
| `POST`   | `/auth/me`         | **`isAuthenticated`** | Retrieve details of the current user |

### Invoice Routes (`/invoices`)

| Method    | Endpoint                   | Protection               | Description                                            |
| :-------- | :------------------------- | :----------------------- | :----------------------------------------------------- |
| `POST`    | `/invoices/upload`         | **Auth** + Rate Limit    | Upload and process an invoice file (multipart)         |
| `GET`     | `/invoices/me`             | **Auth** + Rate Limit    | List all invoices belonging to the current user        |
| `POST`    | `/invoices/:invoiceId`     | **Auth** + Rate Limit    | Save/Update structured data (Line Items/Invoice)       |
| `PATCH`   | `/invoices/:invoiceId`     | **Auth** + Rate Limit    | Update primary fields for a specific invoice           |
| `GET`     | `/invoices/:invoiceId`     | **Auth** + Rate Limit    | Get detailed data for a single invoice                 |

---

## Frontend Routes

| Path                   | Component                       | Description                                                     |
| :--------------------- | :------------------------------ | :-------------------------------------------------------------- |
| `/`                    | `HomePage`                      | Landing/Main user dashboard with upload area                    |
| `/register`            | `RegisterPage`                  | User registration form                                          |
| `/login`               | `LoginPage`                     | User login form                                                 |
| `/profile`             | `ProfilePage`                   | User profile information (Protected)                            |
| `/invoices`            | `InvoicesPage`                  | List of all uploaded invoices (Protected)                       |
| `/invoices/:invoiceId` | `InvoiceDetailsPage`            | Detail view to review and edit extracted data (Protected)       |

---

## Design Choices & Limitations

### Design Choices

- **Gemini 2.0 Flash:** Chosen for its speed and proficiency in structured data extraction, making it highly suitable for synchronous API calls where latency is critical.
- **Schema-Guided Prompting:** The Gemini prompt includes an explicit JSON format requirement, acting as a **soft schema** to ensure highly structured and predictable output for easy database mapping.
- **Non-Invoice Filtering:** The prompt includes a critical instruction to return `"INVALID_INVOICE_DATA"` if the input text is irrelevant, preventing accidental processing and providing a clean way to handle junk data.
- **JWT for Access Control:** Using **JSON Web Tokens (JWT)** and the `isAuthenticated` middleware ensures all critical API endpoints are restricted to authenticated users.

### Current Limitations

- **No Job Queue:** The synchronous LLM call can still block the API route for several seconds. For production scale, asynchronous processing is required.
- **No Automated Review Flagging:** The system doesn't automatically assess LLM confidence to change the status to `NEEDS_REVIEW`.
- **Dependency on `pdfText` Quality:** The extraction accuracy is heavily reliant on the quality of the OCR or text parsing performed upstream of the `extractInvoiceData` function.

---

## Future Improvements

- **Asynchronous Processing:** Implement a dedicated job queue (e.g., **Bull/Redis**) to offload the LLM extraction into a background job, updating the client via websockets.
- **Confidence Scoring:** Integrate LLM-provided confidence scores to automatically route low-confidence extractions to a `NEEDS_REVIEW` status.
- **Image/PDF Handling:** Enhance the upstream logic to improve text extraction from image and PDF files, especially those with complex layouts.
- **Test Coverage:** Add comprehensive unit and integration tests across the backend services and controller logic.
