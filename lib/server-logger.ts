import fs from 'fs';
import path from 'path';

export function logToFile(message: string) {
    try {
        // Only run in Node.js environment
        if (typeof process !== 'undefined' && process.versions && process.versions.node) {
            const logPath = path.join(process.cwd(), 'auth-debug.log');
            const timestamp = new Date().toISOString();
            fs.appendFileSync(logPath, `[${timestamp}] ${message}\n`);
        }
    } catch (error) {
        // Silently fail if fs is not available or other errors
    }
}
