import fs from 'fs/promises';
import path from 'path';
import { VehicleRecord } from '../types';

// FIX: Polyfill __dirname for ES Modules
import { fileURLToPath } from 'url';
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// The db.json file will be created inside this directory once compiled.
const dbPath = path.join(__dirname, 'db.json');

interface DbShape {
    vehicles: VehicleRecord[];
}

export async function readDb(): Promise<DbShape> {
    try {
        const data = await fs.readFile(dbPath, 'utf-8');
        return JSON.parse(data);
    } catch (error: any) {
        if (error.code === 'ENOENT') {
            // File doesn't exist, create it with initial structure
            const initialDb: DbShape = { vehicles: [] };
            await writeDb(initialDb);
            return initialDb;
        }
        throw error;
    }
}

export async function writeDb(data: DbShape): Promise<void> {
    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), 'utf-8');
}
