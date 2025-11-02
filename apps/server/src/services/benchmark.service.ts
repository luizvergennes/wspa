// T019: BenchmarkService - CRUD operations for benchmarks
import prisma from "@wspa/db";
import type { PrismaClient } from "node_modules/@wspa/db/prisma/generated/client";
import { PrismaClientKnownRequestError } from "node_modules/@wspa/db/prisma/generated/internal/prismaNamespace";
import type {
  CreateBenchmarkInput,
  UpdateBenchmarkInput,
} from "../schemas/benchmark.schema";
import { NotFoundError } from "../types/errors";

export class BenchmarkService {
  private readonly prisma: PrismaClient;

  constructor(prismaPar: PrismaClient) {
    this.prisma = prismaPar;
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
          loadProfile: JSON.stringify(data.loadProfile),
        },
      });

      return {
        ...benchmark,
        loadProfile: JSON.parse(benchmark.loadProfile),
      };
    } catch (error: unknown) {
      // Handle unique constraint violation
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new Error(`Benchmark with name "${data.name}" already exists`);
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
        "BenchmarkConfig"
      );
    }

    return {
      ...benchmark,
      loadProfile: JSON.parse(benchmark.loadProfile),
    };
  }

  /**
   * Find all benchmarks
   */
  async findAll() {
    const benchmarks = await this.prisma.benchmarkConfig.findMany({
      orderBy: { createdAt: "desc" },
    });

    return benchmarks.map((b) => ({
      ...b,
      loadProfile: JSON.parse(b.loadProfile),
    }));
  }

  /**
   * Update benchmark by ID
   */
  async update(id: string, data: UpdateBenchmarkInput) {
    try {
      // Check if benchmark exists
      await this.findById(id);

      const updateData: Record<string, string> = {};
      if (data.name) {
        updateData.name = data.name;
      }
      if (data.description) {
        updateData.description = data.description;
      }
      if (data.loadProfile) {
        updateData.loadProfile = JSON.stringify(data.loadProfile);
      }

      const benchmark = await this.prisma.benchmarkConfig.update({
        where: { id },
        data: updateData,
      });

      return {
        ...benchmark,
        loadProfile: JSON.parse(benchmark.loadProfile),
      };
    } catch (error: unknown) {
      // Handle unique constraint violation
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new Error(`Benchmark with name "${data.name}" already exists`);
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

    // Check if there are any test runs using this benchmark
    const testRunsCount = await this.prisma.testRun.count({
      where: { benchmarkId: id },
    });

    if (testRunsCount > 0) {
      throw new Error(
        `Cannot delete benchmark: ${testRunsCount} test run${testRunsCount === 1 ? '' : 's'} ${testRunsCount === 1 ? 'is' : 'are'} using this benchmark. Delete the test runs first.`
      );
    }

    await this.prisma.benchmarkConfig.delete({
      where: { id },
    });

    return true;
  }
}

// Singleton instance
export const benchmarkService = new BenchmarkService(prisma);
