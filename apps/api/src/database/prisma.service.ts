import { Injectable, type OnModuleDestroy, type OnModuleInit } from '@nestjs/common';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

import { PrismaClient } from '../generated/prisma/client.js';
import 'dotenv/config';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    constructor() {
        const databaseUrl = process.env.DATABASE_URL;

        if(!databaseUrl) {
            throw new Error("Cannot find DATABASE_URL");
        }

        const url = new URL(databaseUrl);

        const adapter = new PrismaMariaDb({
            host: url.hostname,
            port: Number(url.port || "3306"),
            user: url.username,
            password: decodeURIComponent(url.password),
            database: url.pathname.slice(1),
        });

        super( { adapter } );
    }

    async onModuleInit(): Promise<void> {
        await this.$connect();
    }

    async onModuleDestroy(): Promise<void> {
        await this.$disconnect();
    }
}