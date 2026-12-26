export type DomainErrorCode =
  | "UNAUTHORIZED"
  | "NOT_FOUND"
  | "VALIDATION_ERROR"
  | "RESTAURANT_CLOSED"
  | "SAFETY_DATA_MISSING"
  | "DIET_VIOLATION"
  | "ALLERGEN_VIOLATION"
  | "CONSTRAINT_VIOLATION"
  | "CONSTRAINT_LOOSEN_FORBIDDEN"
  | "DIFFERENT_RESTAURANT"
  | "EMPTY_CART"
  | "CONFIRMATION_REQUIRED"
  | "CONFIRMATION_INVALID"
  | "CONFIRMATION_EXPIRED"
  | "CONFIRMATION_ALREADY_USED"
  | "CART_CHANGED"
  | "HIGH_VALUE_CONFIRMATION_REQUIRED"
  | "CANNOT_CANCEL_ORDER";

export class DomainError extends Error {
  readonly code: DomainErrorCode;
  readonly httpStatus: number;
  readonly nextStep: string;
  readonly details?: Record<string, unknown>;

  constructor(opts: {
    code: DomainErrorCode;
    message: string;
    nextStep: string;
    httpStatus?: number;
    details?: Record<string, unknown>;
  }) {
    super(opts.message);
    this.name = "DomainError";
    this.code = opts.code;
    this.nextStep = opts.nextStep;
    this.httpStatus = opts.httpStatus ?? 400;
    this.details = opts.details;
  }

  toJSON() {
    return {
      error: {
        code: this.code,
        message: this.message,
        nextStep: this.nextStep,
        ...(this.details ? { details: this.details } : {}),
      },
    };
  }
}
