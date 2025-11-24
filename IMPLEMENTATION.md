# WSPA Monorepo Implementation Overview

This document provides a consolidated overview of the WSPA (Web Server Performance Analysis) monorepo, detailing the implementation of its key applications and packages.

---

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

---

# WSPA Server Application Implementation

This document provides a comprehensive overview of the WSPA server application's architecture, features, and implementation details.

## 1. Overview

The WSPA server is a Bun-based REST API built with Hono. It serves as the backend for the WSPA (Web Server Performance Analysis) platform, providing the following core functionalities:

-   **API Endpoints:** Exposes a RESTful API for managing servers, benchmarks, and test runs.
-   **Test Orchestration:** Manages the entire lifecycle of a performance test, from starting the server container to collecting and analyzing metrics.
-   **Docker Integration:** Uses Dockerode to programmatically control Docker containers for running web servers under test.
-   **Database Interaction:** Interacts with a database via Prisma to persist server configurations, benchmark definitions, and test run results.

## 2. Core Technologies & Libraries

The server application is built on a modern and efficient technology stack:

### 2.1. Runtime & Framework

-   **Bun:** A fast, all-in-one JavaScript runtime and toolkit.
-   **Hono:** A small, simple, and ultrafast web framework for the edge.

### 2.2. Database & ORM

-   **Prisma:** A next-generation ORM for Node.js and TypeScript.
-   **@wspa/db:** A shared database package containing the Prisma schema and generated client.

### 2.3. API & Validation

-   **Zod:** A TypeScript-first schema declaration and validation library.
-   **@hono/zod-validator:** A Hono middleware for validating requests with Zod.

### 2.4. Containerization & Testing

-   **Dockerode:** A Node.js module for controlling the Docker Remote API.
-   **Playwright:** A framework for end-to-end testing, used for custom load testing scripts.

## 3. Project Structure

The `@server` application follows a structured and modular architecture:

```
/apps/server
├── src/
│   ├── middleware/   # Hono middleware (e.g., request logging)
│   ├── routes/       # API route handlers (benchmarks, servers, test-runs)
│   ├── schemas/      # Zod schemas for data validation
│   ├── services/     # Business logic and core functionalities
│   ├── types/        # Custom type definitions and error classes
│   └── index.ts      # Application entry point and Hono setup
├── package.json    # Project dependencies and scripts
├── tsconfig.json   # TypeScript configuration
└── tsdown.config.ts# Build configuration for tsdown
```

## 4. Key Features & Implementation

### 4.1. API Endpoints & Routing

-   **Hono** is used to define and manage all API routes.
-   The application is structured into three main routers: `benchmarkRouter`, `serverRouter`, and `testRunRouter`.
-   Each router handles the CRUD operations for its respective resource.
-   The `zValidator` middleware is used to validate incoming request bodies against Zod schemas.

### 4.2. Service Layer

-   The core business logic is encapsulated in a service layer, with each service responsible for a specific domain:
    -   `BenchmarkService`: Manages benchmark configurations.
    -   `ServerService`: Manages server configurations.
    -   `TestRunService`: Orchestrates the entire test run lifecycle.
    -   `DockerService`: A wrapper around Dockerode for managing Docker containers.
    -   `MetricsService`: Calculates performance metrics from test results.
    -   `TestExecutorService`: Executes simple and custom load tests.

### 4.3. Test Orchestration

-   The `TestRunService` is the heart of the test orchestration process.
-   When a new test run is created, it starts a Docker container for the specified server, executes the test, collects the metrics, and then cleans up the container.
-   It also manages a queue of active test runs to limit concurrent executions.

### 4.4. Database Interaction

-   **Prisma** is used for all database interactions.
-   The services use the Prisma client to perform CRUD operations on the database.
-   The database schema is defined in the shared `@wspa/db` package.

### 4.5. Error Handling

-   The application uses custom error classes (`ValidationError`, `NotFoundError`, `TooManyRequestsError`) to represent different error scenarios.
-   A `formatErrorResponse` utility function is used to create consistent error responses.

## 5. API Endpoints

### 5.1. Benchmarks (`/benchmarks`)

-   `POST /`: Creates a new benchmark configuration.
-   `GET /`: Lists all benchmark configurations.
-   `GET /:id`: Retrieves a specific benchmark configuration.
-   `PUT /:id`: Updates a benchmark configuration.
-   `DELETE /:id`: Deletes a benchmark configuration.

### 5.2. Servers (`/servers`)

-   `POST /`: Creates a new server configuration.
-   `GET /`: Lists all server configurations.
-   `GET /:id`: Retrieves a specific server configuration.
-   `PUT /:id`: Updates a server configuration.
-   `DELETE /:id`: Deletes a server configuration.

### 5.3. Test Runs (`/test-runs`)

-   `POST /`: Creates and starts a new test run.
-   `GET /`: Lists all test runs, with optional filters.
-   `GET /:id`: Retrieves a specific test run.
-   `POST /:id/cancel`: Cancels a running test.
-   `GET /:id/metrics`: Retrieves the current or final metrics for a test run.
-   `GET /compare`: Compares multiple test runs.

## 6. Configuration

-   The server relies on environment variables for configuration, as defined in `.env.example`.
-   `DATABASE_URL`: The connection string for the database.
-   `CORS_ORIGIN`: The allowed origin for CORS requests.

## 7. Conclusion

The WSPA server is a robust and scalable backend that provides the necessary infrastructure for the WSPA platform. Its modular architecture, clear separation of concerns, and use of modern technologies make it a reliable and maintainable solution for web server performance analysis.

---

# WSPA Database Package Implementation

This document provides a comprehensive overview of the `@wspa/db` package, including its database schema, setup, and usage.

## 1. Overview

The `@wspa/db` package is a shared package that defines the database schema and provides a Prisma client for the WSPA (Web Server Performance Analysis) platform. It is responsible for all database-related concerns, ensuring a consistent and type-safe way to interact with the database across the entire application.

## 2. Core Technologies

-   **Prisma:** A next-generation ORM for Node.js and TypeScript. It is used to define the database schema, generate the database client, and perform database migrations.
-   **SQLite:** A C-language library that implements a small, fast, self-contained, high-reliability, full-featured, SQL database engine. It is used as the database provider for the application.
-   **Docker:** The database is set up to run in a Docker container for development and production environments, as defined in the `docker-compose.yml` file.

## 3. Database Schema

The database schema is defined in `prisma/schema.prisma` and consists of three main models:

### 3.1. `BenchmarkConfig`

Represents a benchmark configuration.

| Field         | Type     | Description                                                                 |
| :------------ | :------- | :-------------------------------------------------------------------------- |
| `id`          | `String` | Unique identifier for the benchmark configuration.                          |
| `name`        | `String` | Name of the benchmark.                                                      |
| `description` | `String` | Description of the benchmark.                                               |
| `loadProfile` | `String` | A JSON string representing the load profile of the benchmark.               |
| `testRuns`    | `TestRun[]` | A list of test runs associated with this benchmark.                         |
| `createdAt`   | `DateTime` | The date and time when the benchmark was created.                           |
| `updatedAt`   | `DateTime` | The date and time when the benchmark was last updated.                      |

### 3.2. `ServerConfig`

Represents a server configuration.

| Field              | Type      | Description                                                                 |
| :----------------- | :-------- | :-------------------------------------------------------------------------- |
| `id`               | `String`  | Unique identifier for the server configuration.                             |
| `name`             | `String`  | Name of the server.                                                         |
| `containerImage`   | `String`  | The Docker container image for the server.                                  |
| `route`            | `String`  | The route to be tested on the server.                                       |
| `containerOptions` | `String?` | A JSON string representing additional Docker container options.             |
| `testRuns`         | `TestRun[]` | A list of test runs associated with this server.                            |
| `createdAt`        | `DateTime`  | The date and time when the server was created.                              |
| `updatedAt`        | `DateTime`  | The date and time when the server was last updated.                         |

### 3.3. `TestRun`

Represents a single test run.

| Field          | Type          | Description                                                                 |
| :------------- | :------------ | :-------------------------------------------------------------------------- |
| `id`           | `String`      | Unique identifier for the test run.                                         |
| `benchmarkId`  | `String`      | The ID of the benchmark configuration used for this test run.               |
| `serverId`     | `String`      | The ID of the server configuration used for this test run.                  |
| `status`       | `TestRunStatus` | The status of the test run (e.g., `PENDING`, `RUNNING`, `COMPLETED`).       |
| `containerId`  | `String?`     | The ID of the Docker container used for this test run.                      |
| `startTime`    | `DateTime`    | The date and time when the test run started.                                |
| `endTime`      | `DateTime?`   | The date and time when the test run ended.                                  |
| `metrics`      | `String?`     | A JSON string representing the performance metrics of the test run.         |
| `errorMessage` | `String?`     | Any error message that occurred during the test run.                        |
| `createdAt`    | `DateTime`    | The date and time when the test run was created.                            |
| `benchmark`    | `BenchmarkConfig` | The benchmark configuration associated with this test run.                  |
| `server`       | `ServerConfig`    | The server configuration associated with this test run.                     |

## 4. Database Setup

We use SQLite

### 4.1. Prisma Client

The Prisma client is generated based on the schema in `prisma/schema.prisma`. The `src/index.ts` file exports a singleton instance of the Prisma client, which can be imported and used by other packages in the monorepo.

### 4.2. Migrations

Database migrations are managed by Prisma Migrate. The migration files are stored in the `prisma/migrations` directory. To create a new migration, you can run the `bunx prisma migrate dev` command.

## 5. Usage

To use the `@wspa/db` package, you can import the Prisma client from the package and use it to perform database operations.

```typescript
import prisma from "@wspa/db";

async function main() {
  const benchmarks = await prisma.benchmarkConfig.findMany();
  console.log(benchmarks);
}

main();
```

## 6. Conclusion

The `@wspa/db` package provides a solid foundation for data persistence in the WSPA platform. Its use of Prisma ensures type safety and a consistent API for database interactions, while the Docker-based setup makes it easy to get started with a local development environment.
