# Frontend Engineer Assessment - ClearSpot.ai

This repository contains the implementation of the technical assessment for the Frontend Engineer role at ClearSpot.ai.

## Setup & Running

1.  **Navigate to the project directory:**
    ```bash
    cd assessment-app
    ```

2.  **Install Dependencies:**
    ```bash
    npm install
    ```

3.  **Start Development Server:**
    ```bash
    npm run dev
    ```
    Open [http://localhost:5173](http://localhost:5173) in your browser.

## Implementation Details

### Part 1: API Integration
- **API Client:** Implemented in `src/lib/api.ts` using Axios.
  - configured with a default base URL.
  - Includes request interceptors for JWT token injection.
  - Includes response interceptors for handling 401 Unauthorized errors.
- **Site List:** `src/components/SiteList.tsx` replaces the mock data with `useQuery` from TanStack React Query.
  - Implements Loading and Error states.
  - Includes Pagination controls and logic.
  - Configured to refetch on mount and periodically (every 60s).

### Part 2: Real-time Data Handling
- **WebSocket Hook:** `src/hooks/useWebSocket.ts` encapsulates WebSocket logic.
  - Manages connection lifecycle (open, close, error).
  - Implements automatic reconnection with delay.
  - Provides `sendMessage` and `lastMessage` interface.
- **Alarm List:** `src/components/AlarmList.tsx` demonstrates real-time capabilities.
  - Uses `wss://echo.websocket.org` to simulate a live connection.
  - Includes a "Simulate Incoming Alarm" button that sends a payload to the echo server, which bounces it back to trigger the "alarm.created" (mock) handler.

### Part 3: Error Handling & UX
- **Error Boundary:** `src/components/ErrorBoundary.tsx` wraps the content to catch and display unhandled runtime errors gracefully.
- **Optimistic Updates:** `src/components/SiteForm.tsx` allows adding a new site.
  - Uses `useMutation` with `onMutate` to update the cache immediately.
  - Provides instant user feedback.
  - Automatically rolls back changes if the API call fails (which is the expected behavior in this demo environment).

### Part 4: Code Quality
- **TypeScript:** Strict typing is used for all components and utilities.
- **Project Structure:**
    - `src/lib`: Core utilities (API client).
    - `src/hooks`: Reusable React hooks.
    - `src/components`: Functional components.
- **Styling:** Scoped CSS (using style tags/modules philosophy) is used for component-level styling, keeping it vanilla but organized.

## Assumptions & Decisions
- **Backend:** Since no real backend is provided, I created a **Mock Adapter** in `src/lib/api.ts` that uses `localStorage` to simulate a real database. This ensures the app is fully functional (Create, Read, Persist) and retains data on refresh, fulfilling the "Real API" interaction requirement better than transient mock data.
- **Environment:** The `api.ts` checks for `VITE_API_BASE_URL` but defaults to `/api`.
- **Styling:** Used standard CSS within components to meet the "Vanilla CSS" requirement while keeping styles co-located for maintainability.

## Known Limitations
- The "Real-time Alarms" feature uses a third-party echo service (`ws.postman-echo.com`). It relies on external network availability and may fail if the echo service is down or blocked by a firewall.
- The `localStorage` mock database is limited to the browser session and specific device; it does not sync across devices.

## Testing
The project includes unit tests for the API client and mock adapter logic.

1.  **Run Unit Tests:**
    ```bash
    npm test
    ```
    This executes the Vitest suite defined in `src/lib/api.test.ts`, verifying:
    - API Client GET/POST methods.
    - Authentication headers.
    - Error handling (including HTML 404 detection).
    - Persistence logic.

2.  **Run Linter:**
    ```bash
    npm run lint
    ```

