-- CreateTable
CREATE TABLE "benchmark_configs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "loadProfile" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "server_configs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "containerImage" TEXT NOT NULL,
    "route" TEXT NOT NULL,
    "containerOptions" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "test_runs" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "benchmarkId" TEXT NOT NULL,
    "serverId" TEXT NOT NULL,
    "status" TEXT NOT NULL,
    "containerId" TEXT,
    "startTime" DATETIME NOT NULL,
    "endTime" DATETIME,
    "metrics" TEXT,
    "errorMessage" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "test_runs_benchmarkId_fkey" FOREIGN KEY ("benchmarkId") REFERENCES "benchmark_configs" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "test_runs_serverId_fkey" FOREIGN KEY ("serverId") REFERENCES "server_configs" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "benchmark_configs_name_key" ON "benchmark_configs"("name");

-- CreateIndex
CREATE UNIQUE INDEX "server_configs_name_key" ON "server_configs"("name");

-- CreateIndex
CREATE INDEX "test_runs_benchmarkId_serverId_createdAt_idx" ON "test_runs"("benchmarkId", "serverId", "createdAt");

-- CreateIndex
CREATE INDEX "test_runs_status_idx" ON "test_runs"("status");
