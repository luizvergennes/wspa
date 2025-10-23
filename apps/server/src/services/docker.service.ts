// T012: Dockerode service wrapper
import Docker from "dockerode";

export class DockerService {
  private readonly docker: Docker;
  private readonly defaultTimeout = 5;

  constructor() {
    // Initialize Docker client with Unix socket
    this.docker = new Docker({ socketPath: "/var/run/docker.sock" });
  }

  /**
   * Check if Docker daemon is accessible
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.docker.ping();
      return true;
    } catch (error) {
      // biome-ignore lint: Error logging is fine here.
      console.error("Docker health check failed:", error);
      return false;
    }
  }

  /**
   * Pull a container image if not already present
   */
  async pullImage(imageName: string): Promise<void> {
    return await new Promise((resolve, reject) => {
      this.docker.pull(
        imageName,
        (err: Error | null, stream: NodeJS.ReadableStream | null) => {
          if (err) {
            reject(err);
            return;
          }

          if (!stream) {
            reject(new Error("No stream received from Docker pull"));
            return;
          }

          this.docker.modem.followProgress(
            stream,
            (errFollow: Error | null) => {
              if (errFollow) {
                reject(errFollow);
              } else {
                resolve();
              }
            }
          );
        }
      );
    });
  }

  /**
   * Create and start a container
   */
  async createAndStartContainer(
    imageName: string,
    options: Docker.ContainerCreateOptions = {}
  ): Promise<Docker.Container> {
    try {
      // Check if image exists, pull if not
      try {
        await this.docker.getImage(imageName).inspect();
      } catch {
        // biome-ignore lint: Error logging is fine here.
        console.log(`Image ${imageName} not found locally, pulling...`);
        await this.pullImage(imageName);
      }

      // Create container
      const container = await this.docker.createContainer({
        Image: imageName,
        ...options,
      });

      // Start container
      await container.start();

      return container;
    } catch (error) {
      // biome-ignore lint: Error logging is fine here.
      console.error("Failed to create/start container:", error);
      throw error;
    }
  }

  /**
   * Stop a container
   */
  async stopContainer(containerId: string, timeout = 10): Promise<void> {
    try {
      const container = this.docker.getContainer(containerId);
      await container.stop({ t: timeout });
    } catch (error) {
      // biome-ignore lint: Error logging is fine here.
      console.error(`Failed to stop container ${containerId}:`, error);
      throw error;
    }
  }

  /**
   * Remove a container
   */
  async removeContainer(containerId: string, force = true): Promise<void> {
    try {
      const container = this.docker.getContainer(containerId);
      await container.remove({ force });
    } catch (error) {
      // biome-ignore lint: Error logging is fine here.
      console.error(`Failed to remove container ${containerId}:`, error);
      throw error;
    }
  }

  /**
   * Get container logs
   */
  async getContainerLogs(containerId: string, tail = 100): Promise<string> {
    try {
      const container = this.docker.getContainer(containerId);
      const logs = await container.logs({
        stdout: true,
        stderr: true,
        tail,
      });
      return logs.toString();
    } catch (error) {
      // biome-ignore lint: Error logging is fine here.
      console.error(`Failed to get logs for container ${containerId}:`, error);
      throw error;
    }
  }

  /**
   * Get container stats
   */
  async getContainerStats(containerId: string): Promise<Docker.ContainerStats> {
    try {
      const container = this.docker.getContainer(containerId);
      const stats = await container.stats({ stream: false });
      return stats as Docker.ContainerStats;
    } catch (error) {
      // biome-ignore lint: Error logging is fine here.
      console.error(`Failed to get stats for container ${containerId}:`, error);
      throw error;
    }
  }

  /**
   * Check if container is accessible and running
   */
  async isContainerAccessible(imageName: string): Promise<boolean> {
    try {
      // Check if image exists
      await this.docker.getImage(imageName).inspect();
      return true;
    } catch (error) {
      // biome-ignore lint: Error logging is fine here.
      console.error(`Image ${imageName} not accessible:`, error);
      return false;
    }
  }

  /**
   * Cleanup: stop and remove container
   */
  async cleanupContainer(containerId: string): Promise<void> {
    try {
      await this.stopContainer(containerId, this.defaultTimeout);
    } catch {
      // Continue to removal even if stop fails
    }

    try {
      await this.removeContainer(containerId, true);
    } catch (error) {
      // biome-ignore lint: Error logging is fine here.
      console.error(`Failed to cleanup container ${containerId}:`, error);
      throw error;
    }
  }
}

// Singleton instance
export const dockerService = new DockerService();
