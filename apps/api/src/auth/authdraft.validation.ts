import { surveyConfidences, surveyPurposes, surveyStudyTimes, surveyTopics } from "./auth.contracts.js";
import { SurveyInput, SurveyTopic, RegisterInput, LoginInput } from "./auth.contracts.js";
import { BadRequestException } from "@nestjs/common";

function isRecord(value: unknown): value is Record<string, string> {
    return (value !== null && typeof value === "object" && !Array.isArray(value));
}

function validationError(message: string, fieldErrors: Record<string, string>): BadRequestException {
    return new BadRequestException({
        message,
        fieldErrors,
    });
}

function requiredString(source: Record<string, unknown>,
    field: string,
    label: string,
    minimum: number,
    maximum: number,
): string {
    const value = source[field];

    if(typeof value !== "string") {
        throw validationError("Thông tin gửi lên chưa hợp lệ.", {
            [field]: `Vui lòng nhập ${label}`,
        },);
    }

    const normalized = value.trim();

    if(normalized.length < minimum || normalized.length > maximum) {
        throw validationError("Thông tin gửi lên chưa hợp lệ.", {
            [field]: `Vui lòng nhập số ký tự của ${label} trong vùng ${minimum} đến ${maximum}.`,
        },);
    }

    return normalized;
}

function isAllowedChoice<T extends string>(value: unknown, choices: readonly T[]): value is T {
    if(typeof value !== "string") {
        return false;
    }

    for(const choice of choices) {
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
        throw validationError("Nội dung khảo sát chưa hợp lệ.", {
            [field]: "Hãy chọn một giá trị hợp lệ.",
        },);
    }
    
    return value;
}

function parseSurvey(value: unknown): SurveyInput | undefined {
    if(value === undefined) {
        return undefined;
    }

    if(!isRecord(value)) {
        throw validationError("Nội dung khảo sát chưa hợp lệ.", {
            survey: "Dữ liệu khảo sát phải là một object.",
        },);
    }

    if(!Array.isArray(value) || value.topics.length > 3) {
        throw validationError("Nội dung khảo sát chưa hợp lệ.", {
            topics: "Danh sách chủ đề phải là một mảng các phần tử nhưng không được lớn hơn 3.",
        },);
    }

    const topics: SurveyTopic[] = [];

    for(const topic of value.topics) {
        if(!isAllowedChoice(topic, surveyTopics) || topics.includes(topic)) {
            throw validationError("Nội dung khảo sát chưa hợp lệ.", {
                topics: "Chủ đề không hợp lệ hoặc bị lỗi.",
            },);
        }

        topics.push(topic);
    }

    return {
        purpose: nullableChoice(value.purpose, surveyPurposes, "purpose"),
        confidence: nullableChoice(value.confidence, surveyConfidences, "confidence"),
        studyTime: nullableChoice(value.studyTime, surveyStudyTimes, "studyTime"),
        topics,
    }
}

function parseEmail(source: Record<string, unknown>): string {
    const email = requiredString(source, "email", "email", 3, 254).toLowerCase();

    if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        throw validationError("Thông tin gửi lên chưa hợp lệ.", {
            email: "Vui lòng nhập email hợp lệ.",
        },);
    }

    return email;
}

function parsePassword(source: Record<string, unknown>): string {
    const password = source.password;

    if(typeof password !== "string" || password.length < 8 || password.length > 128) {
        throw validationError("Thông tin gửi lên chưa hợp lệ.", {
            password: "Mật khẩu phải chứa 8 đến 128 ký tự.",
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
    }
}