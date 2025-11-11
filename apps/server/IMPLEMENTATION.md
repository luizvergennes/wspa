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
