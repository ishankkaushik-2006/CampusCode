# CampusCode Backend API (Phase 1)

Clean Express.js backend foundation for the CampusCode platform.

## Prerequisites

- Node.js (v18 or higher recommended)
- npm

## Setup & Installation

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Environment Variables:
   The `.env` file is initialized automatically on setup:
   ```env
   PORT=5000
   NODE_ENV=development
   CLIENT_URL=http://localhost:5173
   ```

## Running the Server

- **Development mode** (with auto-reload via `nodemon`):
  ```bash
  npm run dev
  ```

- **Production mode**:
  ```bash
  npm start
  ```

## Endpoints

- **GET `/api/health`**
  - Description: API health status check
  - Response:
    ```json
    {
      "success": true,
      "message": "CampusCode API is running"
    }
    ```

## Installed Dependencies

- `express`: Web framework for Node.js
- `cors`: Enable Cross-Origin Resource Sharing
- `dotenv`: Loads environment variables from `.env`
- `helmet`: Security headers
- `morgan`: HTTP request logger
- `nodemon` (dev dependency): Automatically restarts application on changes
