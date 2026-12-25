import { RestrictionData } from "./restrictions";
import { EffectList } from "./effects";

export type CustomCommand = {
    id: string;
    trigger: string;
    description?: string;
};

export type SystemCommand = {
    id: string;
    trigger: string;
    name: string;
};