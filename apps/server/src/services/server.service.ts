// T030: ServerService - CRUD operations for server configurations
import { PrismaClient } from "@wspa/db/prisma/generated";
import type {
	CreateServerInput,
	UpdateServerInput,
} from "../schemas/server.schema";
import { NotFoundError } from "../types/errors";

export class ServerService {
	private prisma: PrismaClient;

	constructor(prisma: PrismaClient) {
		this.prisma = prisma;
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
					containerOptions: data.containerOptions || null,
				},
			});

			return server;
		} catch (error: any) {
			// Handle unique constraint violation
			if (error.code === "P2002") {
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
			throw new NotFoundError(
				`Server with ID ${id} not found`,
				"ServerConfig",
			);
		}

		return server;
	}

	/**
	 * Find all servers
	 */
	async findAll() {
		const servers = await this.prisma.serverConfig.findMany({
			orderBy: { createdAt: "desc" },
		});

		return servers;
	}

	/**
	 * Update server by ID
	 */
	async update(id: string, data: UpdateServerInput) {
		try {
			// Check if server exists
			await this.findById(id);

			const server = await this.prisma.serverConfig.update({
				where: { id },
				data: {
					...(data.name && { name: data.name }),
					...(data.containerImage && { containerImage: data.containerImage }),
					...(data.route && { route: data.route }),
					...(data.containerOptions !== undefined && {
						containerOptions: data.containerOptions,
					}),
				},
			});

			return server;
		} catch (error: any) {
			// Handle unique constraint violation
			if (error.code === "P2002") {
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

		await this.prisma.serverConfig.delete({
			where: { id },
		});

		return true;
	}
}

// Singleton instance
const prisma = new PrismaClient();
export const serverService = new ServerService(prisma);
