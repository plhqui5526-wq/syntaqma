import { Injectable, ConflictException } from "@nestjs/common";
import { DatabaseService } from "../database/database.service.js";
import type { RowDataPacket } from "mysql2";

interface AccountRow extends RowDataPacket {
    maTaiKhoan: string;
}

@Injectable()
export class AuthService {
    constructor(private readonly databaseService: DatabaseService) {}

    async assertEmailAvailable(email: string): Promise<void> {
        const pool = this.databaseService.getPool();

        const [rows] = await pool.execute<AccountRow[]>("SELECT maTaiKhoan FROM TaiKhoan WHERE email = ? LIMIT 1", [email],);

        if(rows.length > 0) {
            throw new ConflictException("Email này đã được sử dụng.");
        }
    }
}