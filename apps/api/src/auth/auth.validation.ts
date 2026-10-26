import { surveyPurposes, surveyConfidences, surveyStudyTimes, surveyTopics } from "./auth.contracts.js";
import type { SurveyPurpose, SurveyConfidence, SurveyStudyTime, SurveyTopic, SurveyInput } from "./auth.contracts.js";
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