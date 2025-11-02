import prisma from "@wspa/db";
import type { PrismaClient } from "node_modules/@wspa/db/prisma/generated/client";
import { PrismaClientKnownRequestError } from "node_modules/@wspa/db/prisma/generated/internal/prismaNamespace";
import type {
  CreateServerInput,
  UpdateServerInput,
} from "../schemas/server.schema";
import { NotFoundError } from "../types/errors";

export class ServerService {
  private readonly prisma: PrismaClient;

  constructor(prismaPar: PrismaClient) {
    this.prisma = prismaPar;
  }

  /**
   * Create a new server configuration
   */
  async create(data: CreateServerInput) {
    try {
      const server = await this.prisma.serverConfig.create({
        data: {
          name: data.name,
          containerImage: data.containerImage,
          route: data.route,
          containerOptions: data.containerOptions
            ? JSON.stringify(data.containerOptions)
            : null,
        },
      });

      return {
        ...server,
        containerOptions: server.containerOptions
          ? JSON.parse(server.containerOptions)
          : null,
      };
    } catch (error: unknown) {
      // Handle unique constraint violation
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new Error(`Server with name "${data.name}" already exists`);
      }
      throw error;
    }
  }

  /**
   * Find server by ID
   */
  async findById(id: string) {
    const server = await this.prisma.serverConfig.findUnique({
      where: { id },
    });

    if (!server) {
      throw new NotFoundError(`Server with ID ${id} not found`, "ServerConfig");
    }

    return {
      ...server,
      containerOptions: server.containerOptions
        ? JSON.parse(server.containerOptions)
        : null,
    };
  }

  /**
   * Find all servers
   */
  async findAll() {
    const servers = await this.prisma.serverConfig.findMany({
      orderBy: { createdAt: "desc" },
    });

    return servers.map((s) => ({
      ...s,
      containerOptions: s.containerOptions
        ? JSON.parse(s.containerOptions)
        : null,
    }));
  }

  /**
   * Update server by ID
   */
  async update(id: string, data: UpdateServerInput) {
    try {
      // Check if server exists
      await this.findById(id);

      const updateData: Record<string, string | null> = {};
      if (data.name) {
        updateData.name = data.name;
      }
      if (data.containerImage) {
        updateData.containerImage = data.containerImage;
      }
      if (data.route) {
        updateData.route = data.route;
      }
      if (data.containerOptions !== undefined) {
        updateData.containerOptions = data.containerOptions
          ? JSON.stringify(data.containerOptions)
          : null;
      }

      const server = await this.prisma.serverConfig.update({
        where: { id },
        data: updateData,
      });

      return {
        ...server,
        containerOptions: server.containerOptions
          ? JSON.parse(server.containerOptions)
          : null,
      };
    } catch (error: unknown) {
      // Handle unique constraint violation
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === "P2002"
      ) {
        throw new Error(`Server with name "${data.name}" already exists`);
      }
      throw error;
    }
  }

  /**
   * Delete server by ID
   */
  async delete(id: string) {
    // Check if server exists
    await this.findById(id);

    // Check if there are any test runs using this server
    const testRunsCount = await this.prisma.testRun.count({
      where: { serverId: id },
    });

    if (testRunsCount > 0) {
      throw new Error(
        `Cannot delete server: ${testRunsCount} test run${testRunsCount === 1 ? '' : 's'} ${testRunsCount === 1 ? 'is' : 'are'} using this server. Delete the test runs first.`
      );
    }

    await this.prisma.serverConfig.delete({
      where: { id },
    });

    return true;
  }
}

// Singleton instance
export const serverService = new ServerService(prisma);
