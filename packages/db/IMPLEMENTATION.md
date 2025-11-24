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

The database is set up using Docker Compose, as defined in the `docker-compose.yml` file. It uses a MongoDB image and is configured to run with a replica set. The database is initialized with a root user and a database named `wspa`.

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
