import { ApiRoute } from "../api-route";
import type { ControlDeckOverview, ControlDeckSettings, KnownControlDeckActions, KnownControlDeckData } from "../types/control-deck";
import type { ControlDeckView } from "@crowbartools/firebot-types";

export class ControlDeckRoute extends ApiRoute {
    public controlDeckPin: string = "";
    public controlDeckAuthRequired = false;

    protected async fetch(method: string, endpoint: string, body?: object): Promise<Response> {
        const headers = this.controlDeckAuthRequired ? { "x-control-deck-pin": this.controlDeckPin } : undefined;
        return super.fetch(method, endpoint, body, headers);
    }

    /**
     * Fetches the Control Deck settings
     * 
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @returns {ControlDeckSettings} The settings for Firebot's Control Decks
     */
    async getControlDeckSettings(): Promise<ControlDeckSettings> {
        return super.fetch("GET", `${this.baseUrl}/control-deck/settings`)
            .then(res => res.json());
    }

    /**
     * Fetches the list of Control Decks from the Firebot API
     * 
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @returns {ControlDeckOverview[]} Array of Control Deck IDs and names
     */
    async getControlDecks(): Promise<ControlDeckOverview[]> {
        return this.fetch("GET", `${this.baseUrl}/control-deck/decks`)
            .then(res => res.json());
    }

    /**
     * Fetches a specific Control Deck from the Firebot API
     * 
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @param deckId - The ID of the control deck to retrieve
     * @returns {ControlDeckView} The details of the specified Control Deck
     */
    async getControlDeck(deckId: string): Promise<ControlDeckView> {
        return this.fetch("GET", `${this.baseUrl}/control-deck/decks/${deckId}`)
            .then(res => res.json());
    }

    private async interactControl(
        deckId: string,
        controlId: string,
        action: KnownControlDeckActions[keyof KnownControlDeckActions][number],
        data?: KnownControlDeckData[keyof KnownControlDeckData]
    ) {
        await this.fetch("POST", `${this.baseUrl}/control-deck/decks/${deckId}/controls/${controlId}/interact`, { action, data });
    }

    /**
     * Presses a Control Deck Button
     * 
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @param deckId - The ID of the control deck to perform the action on.
     * @param controlId - The ID of the button to press.
     */
    async pressButtonControl(
        deckId: string,
        controlId: string
    ) {
        await this.interactControl(deckId, controlId, "press");
    }

    /**
     * Toggles or Sets a Control Deck Switch
     * 
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @param deckId - The ID of the control deck to perform the action on.
     * @param controlId - The ID of the Switch to toggle or set.
     * @param desiredState - The desired state of the switch. undefined to toggle.
     */
    async toggleSwitchControl(
        deckId: string,
        controlId: string,
        desiredState?: boolean
    ) {
        await this.interactControl(deckId, controlId, "toggle", desiredState)
    }
}