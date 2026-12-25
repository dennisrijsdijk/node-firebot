import { ApiRoute } from "../api-route";
import type { Quote, FormattedQuote } from "@crowbartools/firebot-types";

export class QuotesRoute extends ApiRoute {
    /**
     * Fetches the list of quotes from the Firebot API.
     *
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @returns {FormattedQuote[]} An array of quotes.
     */
    async getQuotes(): Promise<FormattedQuote[]> {
        return this.fetch("GET", `${this.baseUrl}/quotes`).then(res => res.json()) as Promise<FormattedQuote[]>;
    }

    /**
     * Fetches a specific quote by its ID from the Firebot API.
     *
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @param quoteId - The ID of the quote to retrieve.
     * @returns {FormattedQuote} The details of the specified quote.
     */
    async getQuote(quoteId: number): Promise<FormattedQuote> {
        return this.fetch("GET", `${this.baseUrl}/quotes/${quoteId}`).then(res => res.json()) as Promise<FormattedQuote>;
    }

    /**
     * Creates a new quote in the Firebot API.
     *
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @param quote - The quote data to create.
     * @returns {FormattedQuote} The created quote.
     */
    async createQuote(quote: Quote): Promise<FormattedQuote> {
        return this.fetch("POST", `${this.baseUrl}/quotes`, quote).then(res => res.json()) as Promise<FormattedQuote>;
    }

    /**
     * Creates or edits a quote in the Firebot API.
     *
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @param quote - The quote data to create or edit.
     * @returns {FormattedQuote} The created or edited quote.
     */
    async addOrEditQuote(quote: Quote): Promise<FormattedQuote> {
        return this.fetch("PUT", `${this.baseUrl}/quotes/${quote._id}`, quote)
            .then(res => res.json()) as Promise<FormattedQuote>;
    }

    /**
     * Updates an existing quote in the Firebot API.
     *
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @param quoteId - The ID of the quote to update.
     * @param quoteUpdates - The partial quote data to update. Only the provided fields will be updated.
     * @returns {FormattedQuote} The updated quote.
     */
    async updateQuote(quoteId: number, quoteUpdates: Partial<Quote>): Promise<FormattedQuote> {
        return this.fetch("PATCH", `${this.baseUrl}/quotes/${quoteId}`, quoteUpdates)
            .then(res => res.json()) as Promise<FormattedQuote>;
    }

    /**
     * Deletes a quote from the Firebot API.
     *
     * @throws {Error} If the API response indicates an error or a connection issue occurs.
     * @param quoteId - The ID of the quote to delete.
     */
    async deleteQuote(quoteId: number): Promise<void> {
        await this.fetch("DELETE", `${this.baseUrl}/quotes/${quoteId}`);
    }
}