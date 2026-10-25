import { Injectable, type OnModuleInit, type OnModuleDestroy } from '@nestjs/common';
import 'dotenv/config';
import { createPool, type Pool } from 'mysql2/promise';

@Injectable()
export class DatabaseService implements OnModuleInit, OnModuleDestroy {
    private readonly pool: Pool;

    getPool(): Pool {
        return this.pool;
    }
    
    constructor() {
        const databaseUrl = process.env.DATABASE_URL;

        if(!databaseUrl) {
            throw new Error("Không thể tìm DATABASE_URL");
        }

        this.pool = createPool(databaseUrl);
    }

    async onModuleInit(): Promise<void> {
        await this.pool.query("SELECT 1");
    }

    async onModuleDestroy(): Promise<void> {
        await this.pool.end();
    }
}