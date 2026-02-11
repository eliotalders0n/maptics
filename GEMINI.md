### Project Overview

This is a full-stack monorepo project consisting of a React frontend and a backend powered by Firebase Cloud Functions.

**Frontend:**

*   **Framework:** React
*   **Build Tool:** Vite
*   **UI Library:** Chakra UI
*   **State Management:** Zustand
*   **Data Fetching:** React Query
*   **HTTP Client:** Axios
*   **Routing:** React Router

**Backend:**

*   **Platform:** Firebase Cloud Functions
*   **Services:**
    *   Firebase Admin
    *   Nodemailer for sending emails
    *   PDFKit for generating PDFs

### Building and Running

**Frontend:**

*   **Install Dependencies:** `npm install`
*   **Run Development Server:** `npm run dev`
*   **Build for Production:** `npm run build`
*   **Lint:** `npm run lint`
*   **Format:** `npm run format`

**Backend (Firebase Cloud Functions):**

*   **Install Dependencies:** `cd core-services && npm install`
*   **Run Emulators:** `npm run serve`
*   **Deploy Functions:** `npm run deploy`
*   **View Logs:** `npm run logs`

### Development Conventions

*   The frontend uses TypeScript and follows standard React conventions.
*   The backend is written in JavaScript and uses the `eslint-config-google` for linting.
*   The project uses a path alias `@` to refer to the `src` directory in the frontend.
