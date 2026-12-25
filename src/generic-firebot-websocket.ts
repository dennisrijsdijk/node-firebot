import { WebsocketMessage } from "./types/websocket";

export abstract class GenericFirebotWebSocket {
    private _ws?: WebSocket;
    private _url: string;
    private _subscriptionType: string;
    private _pingInterval?: NodeJS.Timeout;
    private _pongTimeout?: NodeJS.Timeout;
    private readonly _pingIntervalMs = 15_000;
    private readonly _pongTimeoutMs = 15_000;

    constructor(subscriptionType: string, host: string, port: number, secure = false) {
        this._subscriptionType = subscriptionType;
        const protocol = secure ? "wss" : "ws";
        this._url = `${protocol}://${host}:${port}`;
    }

    protected abstract onOpen(): Promise<void> | void;

    protected abstract onMessage(message: WebsocketMessage): Promise<void> | void;

    protected abstract onClose(code: number, reason: string): Promise<void> | void;

    protected abstract onError(error: Error): Promise<void> | void;

    private handleMessage(ev: MessageEvent<string>): void {
        const messageData: WebsocketMessage = JSON.parse(ev.data);

        if (
            messageData.type === "response" && messageData.id === 0 && messageData.name === "success"
        ) {
            void this.onOpen();
            this.startKeepAlive();
        } else if (
            messageData.type === "response" &&
            messageData.id === 0 &&
            messageData.name === "error" &&
            messageData.data === "socket already subscribed"
        ) {
            this.handlePong();
            return;
        }

        void this.onMessage(messageData);
    }

    private handleOpen(): void {
        this.send(this._subscriptionType, {}, 0);
    }

    private handleClose(ev: CloseEvent): void {
        this.stopKeepAlive();
        void this.onClose(ev.code, ev.reason);
        if (!this._ws) {
            return;
        }
        this._ws.onmessage = null;

        this._ws = undefined;
    }

    private handleError(ev: Event): void {
        void this.onError((ev as ErrorEvent).error);
    }

    public connect(): void {
        this.disconnect(4001);

        this._ws = new WebSocket(this._url);
        this._ws.onopen = this.handleOpen.bind(this);
        this._ws.onmessage = this.handleMessage.bind(this);
        this._ws.onclose = this.handleClose.bind(this);
        this._ws.onerror = this.handleError.bind(this);
    }

    public disconnect(code?: number, message?: string): void {
        this._ws?.close(code, message);
    }

    protected send(name: string, data?: object, id?: number | string) {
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
        this.send(this._subscriptionType, {}, 0);
    }

    private handlePong(): void {
        if (this._pongTimeout) {
            clearTimeout(this._pongTimeout);
            this._pongTimeout = undefined;
        }
    }

    private handlePongTimeout(): void {
        this.onError(new Error("WebSocket pong timeout"));
        // Close with a specific code to indicate timeout.
        this.disconnect(4002, "Pong timeout");
    }
}