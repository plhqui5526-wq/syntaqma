import { Module } from "@nestjs/common";
import { AuthService } from "./auth.service.js";
import { PasswordHasherService } from "./password-hasher.service.js";

@Module({
    providers: [AuthService, PasswordHasherService],
    exports: [AuthService],
})
export class AuthModule {}