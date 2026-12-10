/** The check-english script is plain Node, so its exported functions need types
 * here for the test and for anything else that imports them. */
export function looksPortuguese(line: string, ext?: string, commentsOnly?: boolean): boolean;
export function looksPortuguesePath(path: string): boolean;
export function looksPortugueseName(name: string): boolean;
export function declaredName(line: string): string | null;
export function ptWords(line: string, ext?: string, commentsOnly?: boolean): Set<string>;
export function declaredObject(line: string): string | null;
export function textOf(line: string, ext?: string, commentsOnly?: boolean): string;
