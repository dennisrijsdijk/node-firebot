import { EventEmitter } from "events";
import { WebsocketEvents, WebsocketMessage } from "./types/websocket";

export class FirebotWebSocket {
    private _eventEmitter: EventEmitter;
    private _ws?: WebSocket;
    private _url: string;
    private _pingInterval?: NodeJS.Timeout;
    private _pongTimeout?: NodeJS.Timeout;
    private readonly _pingIntervalMs = 15_000;
    private readonly _pongTimeoutMs = 15_000;

    constructor(host: string, port: number, secure = false) {
        this._eventEmitter = new EventEmitter();
        const protocol = secure ? "wss" : "ws";
        this._url = `${protocol}://${host}:${port}`;
    }

    on<TKey extends keyof WebsocketEvents>(event: TKey, listener: (data: WebsocketEvents[TKey]) => void): void {
        this._eventEmitter.on(event as string, listener);
    }

    off<TKey extends keyof WebsocketEvents>(event: TKey, listener: (data: WebsocketEvents[TKey]) => void): void {
        this._eventEmitter.off(event as string, listener);
    }

    private emit<TKey extends keyof WebsocketEvents>(event: TKey, data: WebsocketEvents[TKey]): void {
        this._eventEmitter.emit(event as string, data);
    }

    private handleMessage(ev: MessageEvent<string>): void {
        const messageData: WebsocketMessage = JSON.parse(ev.data);

        if (
            messageData.type === "response" &&
            messageData.id === 0 &&
            messageData.name === "error" &&
            messageData.data === "socket already subscribed"
        ) {
            this.handlePong();
            return;
        }
        
        this.emit("message", ev.data);

        if (messageData.type === "event") {
            this.emit(messageData.name, messageData.data);
            return;
        }

        if (messageData.type === "response") {
            if (messageData.id === 0 && messageData.name === "success") {
                this.emit("connected", undefined);
                this.startKeepAlive();
                return;
            }
            this.emit("response", { id: messageData.id, name: messageData.name, data: messageData.data });
        }
    }

    private handleOpen(): void {
        this.send("subscribe-events", {}, 0);
    }

    private handleClose(ev: CloseEvent): void {
        this.stopKeepAlive();
        this.emit("disconnected", { code: ev.code, reason: ev.reason });
        if (!this._ws) {
            return;
        }
        this._ws.onmessage = null;

        this._ws = undefined;
    }

    private handleError(ev: Event): void {
        this.emit("error", (ev as ErrorEvent).error);
    }

    connect(): void {
        this.disconnect(4001);

        this._ws = new WebSocket(this._url);
        this._ws.onopen = this.handleOpen.bind(this);
        this._ws.onmessage = this.handleMessage.bind(this);
        this._ws.onclose = this.handleClose.bind(this);
        this._ws.onerror = this.handleError.bind(this);
    }

    disconnect(code?: number, message?: string): void {
        this._ws?.close(code, message);
    }

    send(name: string, data?: object, id?: number | string) {
        if (!this._ws || this._ws.readyState !== WebSocket.OPEN) {
            throw new Error("WebSocket is not connected");
        }

        const message = {
            type: "invoke",
            name,
            id: id ?? crypto.randomUUID(),
            data: data ?? {}
        };
        this._ws.send(JSON.stringify(message));
    }

    private startKeepAlive(): void {
        this.stopKeepAlive();

        // Send the first ping immediately, then continue on the interval.
        this.sendPing();
        this._pingInterval = setInterval(() => this.sendPing(), this._pingIntervalMs);
    }

    private stopKeepAlive(): void {
        if (this._pingInterval) {
            clearInterval(this._pingInterval);
            this._pingInterval = undefined;
        }

        if (this._pongTimeout) {
            clearTimeout(this._pongTimeout);
            this._pongTimeout = undefined;
        }
    }

    private sendPing(): void {
        if (!this._ws || this._ws.readyState !== WebSocket.OPEN) {
            return;
        }

        // Reset pong timer for this ping.
        if (this._pongTimeout) {
            clearTimeout(this._pongTimeout);
        }

        this._pongTimeout = setTimeout(() => this.handlePongTimeout(), this._pongTimeoutMs);
        this.send("subscribe-events", {}, 0);
    }

    private handlePong(): void {
        if (this._pongTimeout) {
            clearTimeout(this._pongTimeout);
            this._pongTimeout = undefined;
        }
    }

    private handlePongTimeout(): void {
        this.emit("error", new Error("WebSocket pong timeout"));
        // Close with a specific code to indicate timeout.
        this.disconnect(4002, "Pong timeout");
    }
}