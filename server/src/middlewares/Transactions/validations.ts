import { ITransactionModel, TransactionType } from "../../models/IModels";

const isNonEmptyString = (value: unknown): value is string =>
    typeof value === "string" && value.trim().length > 0;

const isValidAmount = (value: unknown): boolean =>
    typeof value === "number" && Number.isFinite(value) && value > 0;

const isValidDate = (value: unknown): boolean =>
    value instanceof Date && !isNaN(value.getTime());

const isValidNote = (value: unknown): boolean =>
    value === undefined || value === null || (typeof value === "string" && value.length <= 500);

const validateCreateTransactionData = (data: Partial<ITransactionModel>): boolean => {
    if (!isValidAmount(data.amount)) return false;
    if (!Object.values(TransactionType).includes(data.type as TransactionType)) return false;
    if (!isNonEmptyString(data.userId)) return false;
    if (!isNonEmptyString(data.category)) return false;
    if (!isNonEmptyString(data.profileId)) return false;
    if (!isValidNote(data.note)) return false;
    if (data.date !== undefined && !isValidDate(data.date)) return false;
    return true;
};

// Every field is optional on update, but any field that is present must be valid.
// (Checking with truthiness let amount 0 and invalid dates through.)
const validateUpdateTransactionData = (data: Partial<ITransactionModel>): boolean => {
    if (data.amount !== undefined && !isValidAmount(data.amount)) return false;
    if (data.type !== undefined && !Object.values(TransactionType).includes(data.type as TransactionType)) return false;
    if (!isValidNote(data.note)) return false;
    if (data.category !== undefined && !isNonEmptyString(data.category)) return false;
    if (data.date !== undefined && !isValidDate(data.date)) return false;
    return true;
};

export { validateCreateTransactionData, validateUpdateTransactionData };
