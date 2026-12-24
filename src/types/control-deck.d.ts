import type { ControlDeck } from "@crowbartools/firebot-types";
import type { WebsocketMessage } from "./websocket";

export type KnownControlDeckActions = {
    "firebot:button": [ "press" ],
    "firebot:switch": [ "toggle" ]
}

export type KnownControlDeckData = {
    "firebot:switch": boolean
}

export type ControlDeckControlStateUpdated = {
    deckid: string;
    controlId: string;
    state: unknown;
}

export type ControlDeckOverview = {
    id: string;
    name: string;
}

export type ControlDeckSettings = {
    enabled: boolean;
    pinRequired: boolean;
    orientationMode: "fixed" | "dynamic";
    defaultDeckId: string | null;
}

export type ControlDeckWebsocketEvents = {
    "control-deck:control-state-updated": ControlDeckControlStateUpdated;
    "control-deck:settings-updated": ControlDeckSettings;
    "control-deck:deck-updated": ControlDeck;
    "control-deck:deck-deleted": string;
    "message": WebsocketMessage;
    "connected": void;
    "disconnected": { code: number, reason?: string };
    "error": Error;
    [x: string]: unknown;
}
