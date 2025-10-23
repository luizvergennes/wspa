// T019: BenchmarkService - CRUD operations for benchmarks
import { PrismaClient } from "@wspa/db/prisma/generated";
import type {
	CreateBenchmarkInput,
	UpdateBenchmarkInput,
} from "../schemas/benchmark.schema";
import { NotFoundError } from "../types/errors";

export class BenchmarkService {
	private prisma: PrismaClient;

	constructor(prisma: PrismaClient) {
		this.prisma = prisma;
	}

	/**
	 * Create a new benchmark configuration
	 */
	async create(data: CreateBenchmarkInput) {
		try {
			const benchmark = await this.prisma.benchmarkConfig.create({
				data: {
					name: data.name,
					description: data.description,
					loadProfile: {
						duration: data.loadProfile.duration,
						testType: data.loadProfile.testType,
						concurrency: data.loadProfile.concurrency,
						scriptPath: data.loadProfile.scriptPath,
					},
				},
			});

			return benchmark;
		} catch (error: any) {
			// Handle unique constraint violation
			if (error.code === "P2002") {
				throw new Error(
					`Benchmark with name "${data.name}" already exists`,
				);
			}
			throw error;
		}
	}

	/**
	 * Find benchmark by ID
	 */
	async findById(id: string) {
		const benchmark = await this.prisma.benchmarkConfig.findUnique({
			where: { id },
		});

		if (!benchmark) {
			throw new NotFoundError(
				`Benchmark with ID ${id} not found`,
				"BenchmarkConfig",
			);
		}

		return benchmark;
	}

	/**
	 * Find all benchmarks
	 */
	async findAll() {
		const benchmarks = await this.prisma.benchmarkConfig.findMany({
			orderBy: { createdAt: "desc" },
		});

		return benchmarks;
	}

	/**
	 * Update benchmark by ID
	 */
	async update(id: string, data: UpdateBenchmarkInput) {
		try {
			// Check if benchmark exists
			await this.findById(id);

			const benchmark = await this.prisma.benchmarkConfig.update({
				where: { id },
				data: {
					...(data.name && { name: data.name }),
					...(data.description && { description: data.description }),
					...(data.loadProfile && {
						loadProfile: {
							duration: data.loadProfile.duration,
							testType: data.loadProfile.testType,
							concurrency: data.loadProfile.concurrency,
							scriptPath: data.loadProfile.scriptPath,
						},
					}),
				},
			});

			return benchmark;
		} catch (error: any) {
			// Handle unique constraint violation
			if (error.code === "P2002") {
				throw new Error(
					`Benchmark with name "${data.name}" already exists`,
				);
			}
			throw error;
		}
	}

	/**
	 * Delete benchmark by ID
	 */
	async delete(id: string) {
		// Check if benchmark exists
		await this.findById(id);

		await this.prisma.benchmarkConfig.delete({
			where: { id },
		});

		return true;
	}
}

// Singleton instance
const prisma = new PrismaClient();
export const benchmarkService = new BenchmarkService(prisma);
