import type { FirebotViewer } from "@crowbartools/firebot-types";

export type ExportViewer = FirebotViewer & {
    currency: Record<string, {
        id: string;
        name: string;
        amount: number;
    }>;
};

export type ViewerCustomRole = {
    id: string;
    name: string;
    showBadgeInChat: boolean;
};

export type SpecificViewer = FirebotViewer & {
    currency: Record<string, number>;
    customRoles: ViewerCustomRole[];
};

export type ViewerMetadataUpdate = {
    username: string;
    metadataKey: string;
    metadataValue?: unknown;
};