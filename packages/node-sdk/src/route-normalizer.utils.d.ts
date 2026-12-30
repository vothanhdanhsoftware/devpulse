import type { ExpressLikeRequest } from './sdk.types';
export declare function resolveRequestRoute(req: ExpressLikeRequest): string;
export declare function normalizeHttpRoute(rawPath: string): string;
export declare function shouldIgnoreRoute(route: string, ignoreRoutes: string[]): boolean;
