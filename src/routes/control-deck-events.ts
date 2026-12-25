import { EventEmitter } from "events";
import type { WebsocketMessage } from "../types/websocket";
import type { ControlDeckWebsocketEvents } from "../types/control-deck";
import { GenericFirebotWebSocket } from "../generic-firebot-websocket";

export class ControlDeckEvents extends GenericFirebotWebSocket {
    private _eventEmitter: EventEmitter;

    constructor(host: string, port: number, secure = false) {
        super("control-deck-connected", host, port, secure);
        this._eventEmitter = new EventEmitter();
    }

    on<TKey extends keyof ControlDeckWebsocketEvents>(event: TKey, listener: (data: ControlDeckWebsocketEvents[TKey]) => void): void {
        this._eventEmitter.on(event as string, listener);
    }

    off<TKey extends keyof ControlDeckWebsocketEvents>(event: TKey, listener: (data: ControlDeckWebsocketEvents[TKey]) => void): void {
        this._eventEmitter.off(event as string, listener);
    }

    private emit<TKey extends keyof ControlDeckWebsocketEvents>(event: TKey, data?: ControlDeckWebsocketEvents[TKey]): void {
        this._eventEmitter.emit(event as string, data);
    }

    protected onOpen(): Promise<void> | void {
        this.emit("connected");
    }

    protected onMessage(message: WebsocketMessage): Promise<void> | void {
        this.emit("message", message);

        if (message.type === "event") {
            this.emit(message.name, message.data);
            return;
        }

        if (message.type === "response") {
            this.emit("response", { id: message.id, name: message.name, data: message.data });
        }
    }

    protected onClose(code: number, reason: string): Promise<void> | void {
        this.emit("disconnected", { code: code, reason: reason });
    }

    protected onError(error: Error): Promise<void> | void {
        this.emit("error", error);
    }
}