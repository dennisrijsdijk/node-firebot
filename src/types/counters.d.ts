import type { EffectList } from "./effects";

export type SimpleCounter = {
    id: string;
    name: string;
    value: number;
};

export type UpdateCounterResponse = {
    oldValue: number;
    newValue: number;
};