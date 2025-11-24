# WSPA Web Application Implementation

This document provides a comprehensive overview of the WSPA web application's architecture, features, and implementation details.

## 1. Overview

The WSPA web application is a React-based single-page application (SPA) built with Vite. It serves as the user interface for the WSPA (Web Server Performance Analysis) platform, allowing users to:

-   **Manage Servers:** Register and configure web server containers for testing.
-   **Manage Benchmarks:** Create and manage benchmark configurations.
-   **Run Tests:** Execute performance tests against configured servers using defined benchmarks.
-   **Monitor Real-time Metrics:** View real-time performance data during test execution.
-   **Analyze Results:** Compare and analyze historical test run data.

## 2. Core Technologies & Libraries

The application leverages a modern stack of technologies and libraries to deliver a robust and efficient user experience.

### 2.1. Frameworks & Build Tools

-   **React 19:** The core UI library for building components.
-   **Vite:** A fast and modern build tool for frontend development.
-   **TanStack Router:** A fully type-safe router for React that handles routing, layouts, and data loading.

### 2.2. State Management & Data Fetching

-   **TanStack Query:** A powerful data synchronization library for fetching, caching, and updating server state.
-   **Axios:** A promise-based HTTP client for making API requests to the WSPA server.

### 2.3. UI & Styling

-   **Tailwind CSS:** A utility-first CSS framework for rapid UI development.
-   **shadcn/ui:** A collection of beautifully designed, accessible, and customizable React components.
-   **Recharts:** A composable charting library for visualizing data.
-   **Lucide React:** A library of simply beautiful and consistent icons.

### 2.4. Forms & Validation

-   **TanStack Form:** A performant and type-safe form library for React.
-   **Zod:** A TypeScript-first schema declaration and validation library.

## 3. Project Structure

The `@web` application follows a feature-oriented project structure, with a clear separation of concerns.

```
/apps/web
├── src/
│   ├── components/   # Reusable UI components (cards, forms, charts, etc.)
│   ├── hooks/        # Custom React hooks for shared logic
│   ├── lib/          # Core utilities, API clients, and providers
│   ├── routes/       # Route components and layouts managed by TanStack Router
│   ├── config.ts     # Application configuration (API URLs, etc.)
│   ├── main.tsx      # Application entry point
│   └── ...
├── public/         # Static assets
├── package.json    # Project dependencies and scripts
└── vite.config.ts  # Vite build configuration
```

## 4. Key Features & Implementation

### 4.1. Routing & Layouts

-   **TanStack Router** is used to manage all application routes, including nested layouts and dynamic URL parameters.
-   The root layout (`__root.tsx`) establishes the main application structure, including the header, navigation, and a global theme provider.
-   Each feature (e.g., Servers, Benchmarks, Test Runs) has its own directory within the `routes` folder, containing index, create, and detail pages.

### 4.2. Data Fetching & Caching

-   **TanStack Query** is used for all data fetching and caching.
-   Custom hooks (e.g., `useServers`, `useBenchmarks`, `useTestRuns`) encapsulate data fetching logic, providing a simple and consistent API for components.
-   The query client is configured with default options for stale time, cache time, and retries to optimize performance and reduce redundant API calls.

### 4.3. Real-time Monitoring

-   The `useRealTimeMetrics` hook implements real-time monitoring for active test runs.
-   It uses `setInterval` to poll the API for fresh metrics at a configurable interval.
-   The hook provides the current status, elapsed time, and performance metrics, which are then displayed in the UI.

### 4.4. Component-Based Architecture

-   The application is built using a component-based architecture, with a strong emphasis on reusability.
-   **shadcn/ui** provides a solid foundation of accessible and customizable components.
-   Custom components are organized by feature and type (e.g., cards, forms, lists) within the `components` directory.

### 4.5. State Management

-   For server state, **TanStack Query** is the single source of truth.
-   For local UI state, React's built-in `useState` and `useReducer` hooks are used.
-   Forms are managed by **TanStack Form**, which handles form state, validation, and submission.

## 5. Pages & Functionality

### 5.1. Home (`/`)

-   The main landing page of the application.
-   Displays the WSPA ASCII art and a summary of the API status.

### 5.2. Servers (`/servers`)

-   **`/servers`:** Lists all registered servers, with options to create, edit, and delete.
-   **`/servers/create`:** A form for registering a new server configuration.
-   **`/servers/:id`:** Displays the details of a specific server, with an option to edit.

### 5.3. Benchmarks (`/benchmarks`)

-   **`/benchmarks`:** Lists all benchmark configurations, with options to create, edit, and delete.
-   **`/benchmarks/create`:** A form for creating a new benchmark configuration.
-   **`/benchmarks/:id`:** Displays the details of a specific benchmark, with an option to edit.

### 5.4. Test Runs (`/test-runs`)

-   **`/test-runs`:** Lists all test runs, with a real-time count of active tests.
-   **`/test-runs/create`:** A form for starting a new test run by selecting a server and a benchmark.
-   **`/test-runs/:id`:** Displays the real-time metrics and results of a specific test run.

### 5.5. History (`/history`)

-   **`/history`:** Displays a list of all completed test runs.
-   **`/history/compare`:** A side-by-side comparison of selected test runs.

## 6. Configuration

-   The application's configuration is centralized in `src/config.ts`.
-   This file exports a `config` object containing the API URL, request timeouts, and polling intervals.
-   Environment variables (e.g., `VITE_API_URL`) are used to configure the application for different environments.

## 7. Conclusion

The WSPA web application is a well-structured and feature-rich frontend that provides a powerful and intuitive interface for the WSPA platform. Its modern technology stack, component-based architecture, and clear separation of concerns make it a scalable and maintainable solution for web server performance analysis.
