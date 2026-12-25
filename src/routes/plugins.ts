import { ApiRoute } from "../api-route";

export class PluginsRoute extends ApiRoute {
    /**
     * Asks Firebot to restart a plugin by filename
     *
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     */
    async restartPlugin(fileName: string) {
        await this.fetch("POST", `${this.baseUrl}/plugins/restart`, { fileName });
    }
}