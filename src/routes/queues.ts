import { ApiRoute } from "../api-route";
import type { EffectQueueConfig } from "@crowbartools/firebot-types";

export class QueuesRoute extends ApiRoute {
    /**
     * Fetches the list of effect queues from the Firebot API.
     *
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @returns {EffectQueueConfig[]} An array of effect queue configurations.
     */
    async getEffectQueues(): Promise<EffectQueueConfig[]> {
        return this.fetch("GET", `${this.baseUrl}/queues/`).then(res => res.json()) as Promise<EffectQueueConfig[]>;
    }

    /**
     * Fetches a specific effect queue from the Firebot API.
     *
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @param queueId - The ID of the effect queue to retrieve.
     * @returns {EffectQueueConfig} The details of the specified effect queue.
     */
    async getEffectQueue(queueId: string): Promise<EffectQueueConfig> {
        return this.fetch("GET", `${this.baseUrl}/queues/${encodeURIComponent(queueId)}`)
            .then(res => res.json()) as Promise<EffectQueueConfig>;
    }

    /**
     * Updates a specific effect queue in the Firebot API.
     *
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @param queueId - The ID of the effect queue to update.
     * @param updateMode - The update mode: "pause", "resume", "toggle", "trigger" or "clear".
     * @returns {EffectQueueConfig} The updated effect queue configuration.
     */
    async updateEffectQueue(queueId: string, updateMode: "pause" | "resume" | "toggle" | "trigger" | "clear"): Promise<EffectQueueConfig> {
        return this.fetch("GET", `${this.baseUrl}/queues/${encodeURIComponent(queueId)}/${updateMode}`)
            .then(res => res.json()) as Promise<EffectQueueConfig>;
    }
}