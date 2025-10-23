// T043-T045: TestRunService - Test run orchestration with job queue
import { PrismaClient, TestRunStatus } from "@wspa/db/prisma/generated";
import { NotFoundError } from "../types/errors";
import { dockerService } from "./docker.service";
import { testExecutorService } from "./test-executor.service";
import { metricsService, type PerformanceMetrics } from "./metrics.service";
import { benchmarkService } from "./benchmark.service";
import { serverService } from "./server.service";

export interface CreateTestRunInput {
	benchmarkId: string;
	serverId: string;
}

export interface TestRunFilters {
	benchmarkId?: string;
	serverId?: string;
	status?: TestRunStatus;
}

export class TestRunService {
	private prisma: PrismaClient;
	private activeRuns: Map<string, { abort: () => void }>;
	private readonly MAX_CONCURRENT_TESTS = 3;
	private currentMetrics: Map<string, PerformanceMetrics>;

	constructor(prisma: PrismaClient) {
		this.prisma = prisma;
		this.activeRuns = new Map();
		this.currentMetrics = new Map();
	}

	/**
	 * T043: Create a new test run
	 */
	async create(data: CreateTestRunInput) {
		// T045: Check concurrent test limit
		if (this.activeRuns.size >= this.MAX_CONCURRENT_TESTS) {
			throw new Error(
				`Maximum concurrent tests (${this.MAX_CONCURRENT_TESTS}) reached. Please try again later.`,
			);
		}

		// Validate benchmark and server exist
		const benchmark = await benchmarkService.findById(data.benchmarkId);
		const server = await serverService.findById(data.serverId);

		// Create test run in PENDING status
		const testRun = await this.prisma.testRun.create({
			data: {
				benchmarkId: data.benchmarkId,
				serverId: data.serverId,
				status: "PENDING",
				startTime: new Date(),
			},
		});

		// Start test execution asynchronously (fire and forget)
		this.executeTestRun(testRun.id, benchmark, server).catch((error) => {
			console.error(`Test run ${testRun.id} failed:`, error);
		});

		return testRun;
	}

	/**
	 * T043: Find test run by ID
	 */
	async findById(id: string) {
		const testRun = await this.prisma.testRun.findUnique({
			where: { id },
		});

		if (!testRun) {
			throw new NotFoundError(`Test run with ID ${id} not found`, "TestRun");
		}

		return testRun;
	}

	/**
	 * T043: Find all test runs with optional filters
	 */
	async findAll(filters?: TestRunFilters) {
		const where: any = {};

		if (filters?.benchmarkId) {
			where.benchmarkId = filters.benchmarkId;
		}

		if (filters?.serverId) {
			where.serverId = filters.serverId;
		}

		if (filters?.status) {
			where.status = filters.status;
		}

		const testRuns = await this.prisma.testRun.findMany({
			where,
			orderBy: { createdAt: "desc" },
		});

		return testRuns;
	}

	/**
	 * T044: Execute test run with full orchestration
	 */
	private async executeTestRun(
		testRunId: string,
		benchmark: any,
		server: any,
	) {
		let containerId: string | undefined;
		let containerPort: number | undefined;

		try {
			// Update status to RUNNING
			await this.updateStatus(testRunId, "RUNNING");

			// Track active run
			this.activeRuns.set(testRunId, {
				abort: () => {
					console.log(`Aborting test run ${testRunId}`);
				},
			});

			// T044: Start container via Dockerode
			console.log(
				`Starting container for test run ${testRunId}: ${server.containerImage}`,
			);

			const container = await dockerService.createAndStartContainer(
				server.containerImage,
				{
					ExposedPorts: { "80/tcp": {} },
					HostConfig: {
						PortBindings: {
							"80/tcp": [{ HostPort: "0" }], // Random port
						},
						...(server.containerOptions?.HostConfig || {}),
					},
					...(server.containerOptions || {}),
				},
			);

			containerId = container.id;

			// Wait for container to be ready
			await new Promise((resolve) => setTimeout(resolve, 2000));

			// Get container port
			const containerInfo = await container.inspect();
			containerPort =
				Number.parseInt(
					containerInfo.NetworkSettings.Ports["80/tcp"]?.[0]?.HostPort ||
						"0",
				);

			if (!containerPort) {
				throw new Error("Failed to get container port");
			}

			console.log(`Container started on port ${containerPort}`);

			// Store container ID
			await this.prisma.testRun.update({
				where: { id: testRunId },
				data: { containerId: container.id },
			});

			// T044: Execute test
			const testUrl = `http://localhost:${containerPort}${server.route}`;
			console.log(`Executing test against ${testUrl}`);

			const results = await testExecutorService.executeTest({
				url: testUrl,
				duration: benchmark.loadProfile.duration,
				concurrency: benchmark.loadProfile.concurrency,
				testType: benchmark.loadProfile.testType,
				scriptPath: benchmark.loadProfile.scriptPath,
			});

			// T044: Collect metrics
			const metrics = metricsService.calculateMetrics(
				results,
				benchmark.loadProfile.duration,
			);

			console.log(`Test run ${testRunId} completed:`, metrics);

			// Store metrics and update status
			await this.prisma.testRun.update({
				where: { id: testRunId },
				data: {
					status: "COMPLETED",
					endTime: new Date(),
					metrics: metrics as any,
				},
			});

			// Store in current metrics for real-time access
			this.currentMetrics.set(testRunId, metrics);
		} catch (error: any) {
			console.error(`Test run ${testRunId} failed:`, error);

			// Update to FAILED status with error message
			await this.prisma.testRun.update({
				where: { id: testRunId },
				data: {
					status: "FAILED",
					endTime: new Date(),
					errorMessage: error.message,
				},
			});
		} finally {
			// T044: Cleanup container
			if (containerId) {
				try {
					console.log(`Cleaning up container ${containerId}`);
					await dockerService.cleanupContainer(containerId);
				} catch (error: any) {
					console.error(
						`Failed to cleanup container ${containerId}:`,
						error.message,
					);
				}
			}

			// Remove from active runs
			this.activeRuns.delete(testRunId);
		}
	}

	/**
	 * Update test run status
	 */
	private async updateStatus(testRunId: string, status: TestRunStatus) {
		await this.prisma.testRun.update({
			where: { id: testRunId },
			data: { status },
		});
	}

	/**
	 * Get current metrics for a running test (for real-time monitoring)
	 */
	getCurrentMetrics(testRunId: string): PerformanceMetrics | null {
		return this.currentMetrics.get(testRunId) || null;
	}

	/**
	 * Get number of active test runs
	 */
	getActiveRunsCount(): number {
		return this.activeRuns.size;
	}

	/**
	 * Check if we can accept more test runs
	 */
	canAcceptNewRun(): boolean {
		return this.activeRuns.size < this.MAX_CONCURRENT_TESTS;
	}

	/**
	 * T064: Cancel a running test run
	 */
	async cancel(testRunId: string) {
		const testRun = await this.findById(testRunId);

		// Can only cancel PENDING or RUNNING tests
		if (testRun.status !== "PENDING" && testRun.status !== "RUNNING") {
			throw new Error(
				`Cannot cancel test run with status ${testRun.status}`,
			);
		}

		// Update status to CANCELLED
		await this.prisma.testRun.update({
			where: { id: testRunId },
			data: {
				status: "CANCELLED",
				endTime: new Date(),
			},
		});

		// Cleanup container if exists
		if (testRun.containerId) {
			try {
				await dockerService.cleanupContainer(testRun.containerId);
			} catch (error: any) {
				console.error(
					`Failed to cleanup container ${testRun.containerId}:`,
					error.message,
				);
			}
		}

		// Remove from active runs
		this.activeRuns.delete(testRunId);

		return true;
	}

	/**
	 * T060: Compare multiple test runs with benchmark and server details
	 */
	async compare(testRunIds: string[]) {
		// Fetch all test runs
		const testRuns = await this.prisma.testRun.findMany({
			where: {
				id: { in: testRunIds },
			},
		});

		// Check if all test runs were found
		if (testRuns.length !== testRunIds.length) {
			const foundIds = testRuns.map((tr) => tr.id);
			const missingIds = testRunIds.filter((id) => !foundIds.includes(id));
			throw new NotFoundError(
				`Test runs not found: ${missingIds.join(", ")}`,
				"TestRun",
			);
		}

		// Fetch benchmark and server details for each test run
		const results = await Promise.all(
			testRuns.map(async (testRun) => {
				let benchmarkName = "Unknown";
				let serverName = "Unknown";

				try {
					const benchmark = await benchmarkService.findById(
						testRun.benchmarkId,
					);
					benchmarkName = benchmark.name;
				} catch {
					// Ignore if benchmark not found
				}

				try {
					const server = await serverService.findById(testRun.serverId);
					serverName = server.name;
				} catch {
					// Ignore if server not found
				}

				return {
					id: testRun.id,
					benchmarkName,
					serverName,
					status: testRun.status,
					startTime: testRun.startTime,
					endTime: testRun.endTime,
					metrics: testRun.metrics,
					errorMessage: testRun.errorMessage,
				};
			}),
		);

		return results;
	}
}

// Singleton instance
const prisma = new PrismaClient();
export const testRunService = new TestRunService(prisma);
