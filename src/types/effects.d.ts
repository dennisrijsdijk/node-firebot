export type APIPresetEffectList = {
    id: string;
    name: string;
    args: string[];
};

export type RunEffectsMetadata = {
    username?: string;
    [x: string]: unknown;
};