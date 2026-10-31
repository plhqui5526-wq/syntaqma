import { Injectable, type OnModuleInit, type OnModuleDestroy } from '@nestjs/common';
import 'dotenv/config';
import { createPool, type Pool, type PoolConnection } from 'mysql2/promise';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private readonly pool: Pool;

    getPool(): Pool {
        return this.pool;
    }

    // All steps use the same connection; commit only after every step succeeds.
    async transaction<T>(work: (connection: PoolConnection) => Promise<T>): Promise<T> {
        const connection = await this.pool.getConnection();
        let released = false;
        try {
            await connection.beginTransaction();
            const result = await work(connection);
            await connection.commit();
            return result;
        } catch (error) {
            try { await connection.rollback(); }
            catch { connection.destroy(); released = true; }
            throw error;
        } finally {
            if (!released) connection.release();
        }
    }
    
    constructor() {
        const databaseUrl = process.env.DATABASE_URL;

        if(!databaseUrl) {
            throw new Error("Không thể tìm DATABASE_URL");
        }

        this.pool = createPool({ uri: databaseUrl, timezone: 'Z' });
        this.pool.pool.on('connection', (connection) => {
            connection.query("SET time_zone = '+00:00'", (error) => {
                if (error) connection.destroy();
            });
        });
    }

    async onModuleInit(): Promise<void> {
        await this.pool.query("SELECT 1");
    }

    async onModuleDestroy(): Promise<void> {
        await this.pool.end();
    }
}
