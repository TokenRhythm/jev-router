import type { Context } from '@deepseek-ai/cordis';
import Schema from '@deepseek-ai/schemastery';
export declare const name = "tokenrhythm-jev-router";
export declare const inject: string[];
export declare const PROVIDER = "jev-router";
export interface Config {
    enabled?: boolean;
    provider?: string;
    c0?: string;
    c1?: string;
    c2?: string;
    c3?: string;
    defaultTier?: string;
    timeoutMs?: number;
}
export declare const Config: Schema<Config>;
export declare function apply(ctx: Context, config?: Config): void;
