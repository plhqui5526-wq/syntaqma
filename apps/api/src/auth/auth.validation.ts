import { surveyPurposes, surveyConfidences, surveyStudyTimes, surveyTopics } from "./auth.contracts.js";
import type { RegisterInput, LoginInput, SurveyTopic, SurveyInput } from "./auth.contracts.js";
import { BadRequestException } from "@nestjs/common";

function isRecord(value: unknown,): value is Record<string, unknown> {
    return (typeof value === "object" && value !== null && !Array.isArray(value));
}

function validationError(message: string, fieldErrors: Record<string, string>,): BadRequestException {
    return new BadRequestException({
        message,
        fieldErrors,
    });
}

function requiredString(
    source: Record<string, unknown>,
    field: string,
    label: string,
    minimum: number,
    maximum: number,
): string {
    const value = source[field];
    
    if(typeof value !== "string") {
        throw validationError("Thông tin gửi lên chưa hợp lệ",
            { [field]: `Hãy nhập ${label}`, },
        );
    }

    const normalized = value.trim();

    if(normalized.length < minimum || normalized.length > maximum) {
        throw validationError("Thông tin gửi lên chưa hợp lệ", 
            { [field]: `${label} cần phải có từ ${minimum} đến ${maximum} ký tự.`, },
        );
    }

    return normalized;
}

function isAllowedChoice<T extends string>(value: unknown, choices: readonly T[]): value is T {
    if(typeof value !== "string") {
        return false;
    }

    for (const choice of choices) {
        if(value === choice) {
            return true;
        }
    }

    return false;
}

function nullableChoice<T extends string>(value: unknown, choices: readonly T[], field: string): T | null {
    if(value === null) {
        return null;
    }

    if(!isAllowedChoice(value, choices)) {
        throw validationError("Câu trả lời khảo sát chưa hợp lệ.", 
            { [field]: "Hãy chọn một giá trị hợp lệ.", },
        );
    }

    return value;
}

function parseSurvey(value: unknown): SurveyInput | undefined {
    if(value === undefined) {
        return undefined;
    }

    if(!isRecord(value)) {
        throw validationError("Câu trả lời khảo sát chưa hợp lệ.",
            { survey: "Dữ liệu khảo sát phải là một object.", },
        );
    }

    if(!Array.isArray(value.topics) || value.topics.length > 3) {
        throw validationError("Câu trả lời khảo sát chưa hợp lệ.",
            { topics: "Hãy chọn tối đa 3 chủ đề.", },
        );
    }

    const topics: SurveyTopic[] = [];

    for (const topic of value.topics) {
        if(!isAllowedChoice(topic, surveyTopics) || topics.includes(topic)) {
            throw validationError("Câu trả lời khảo sát chưa hợp lệ.",
                { topics: "Danh sách chủ đề chứa giá trị không hợp lệ hoặc bị trùng.", },
            );
        }
        topics.push(topic);
    }

    return {
        purpose: nullableChoice(
            value.purpose,
            surveyPurposes,
            "purpose",
        ),

        confidence: nullableChoice(
            value.confidence,
            surveyConfidences,
            "confidence",
        ),

        studyTime: nullableChoice(
            value.studyTime,
            surveyStudyTimes,
            "studyTime",
        ),

        topics,
    };
}

export function parseEmail(source: Record<string, unknown>,): string {
    const email = requiredString(source, "email", "email", 3, 254,).toLowerCase();

    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw validationError("Thông tin gửi lên chưa hợp lệ.", {
            email: "Email chưa đúng định dạng",
        },);
    }

    return email;
}

export function parseEmailInput(body: unknown): string {
    if (!isRecord(body)) throw new BadRequestException('Thông tin gửi lên chưa hợp lệ.');
    return parseEmail(body);
}

export function parseVerificationInput(body: unknown): { id: string; token: string } {
    if (!isRecord(body) || typeof body.id !== 'string' || typeof body.token !== 'string') {
        throw new BadRequestException('Liên kết xác minh không hợp lệ.');
    }
    return { id: body.id, token: body.token };
}

function parsePassword(source: Record<string, unknown>,): string {
    const password = source.password;

    if(typeof password !== "string" || password.length < 8 || password.length > 128) {
        throw validationError("Thông tin gửi lên chưa hợp lệ.", {
            password: "Mật khẩu cần có từ 8 đến 128 ký tự.",
        },);
    }

    return password;
}

export function parseRegisterInput(body: unknown): RegisterInput {
    if(!isRecord(body)) {
        throw validationError("Thông tin đăng ký chưa hợp lệ.", {
            body: "Request body phải là một object.",
        },);
    }

    return {
        displayName: requiredString(body, "displayName", "tên hiển thị", 2, 50),
        email: parseEmail(body),
        password: parsePassword(body),
        survey: parseSurvey(body.survey),
    };
}

export function parseLoginInput(body: unknown): LoginInput {
    if(!isRecord(body)) {
        throw validationError("Thông tin đăng nhập chưa hợp lệ.", {
            body: "Request body phải là một object.",
        },);
    }

    return {
        email: parseEmail(body),
        password: parsePassword(body),
    };
}
