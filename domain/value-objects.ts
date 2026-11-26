import { DomainError } from "./errors";

export class Money {
  private constructor(
    public readonly amount: number,
    public readonly currency: string
  ) {}

  static create(amount: number, currency: string = "TRY"): Money {
    if (!Number.isFinite(amount) || amount < 0) {
      throw new DomainError("Money amount cannot be negative or invalid.");
    }
    if (!currency || currency.trim().length !== 3) {
      throw new DomainError("Currency must be a valid 3-letter ISO code.");
    }
    const rounded = Math.round(amount * 100) / 100;
    return new Money(rounded, currency.toUpperCase());
  }

  add(other: Money): Money {
    this.ensureSameCurrency(other);
    return Money.create(this.amount + other.amount, this.currency);
  }

  multiply(factor: number): Money {
    if (!Number.isFinite(factor) || factor < 0) {
      throw new DomainError("Multiplication factor cannot be negative.");
    }
    return Money.create(this.amount * factor, this.currency);
  }

  equals(other: Money): boolean {
    return this.amount === other.amount && this.currency === other.currency;
  }

  private ensureSameCurrency(other: Money): void {
    if (this.currency !== other.currency) {
      throw new DomainError(
        `Currency mismatch: cannot operate on ${this.currency} and ${other.currency}.`
      );
    }
  }
}

export class Quantity {
  private constructor(public readonly value: number) {}

  static create(value: number): Quantity {
    if (!Number.isInteger(value) || value <= 0) {
      throw new DomainError("Quantity must be a positive integer.");
    }
    return new Quantity(value);
  }

  add(other: Quantity): Quantity {
    return Quantity.create(this.value + other.value);
  }

  subtract(other: Quantity): Quantity {
    const result = this.value - other.value;
    if (result <= 0) {
      throw new DomainError("Resulting quantity must remain positive.");
    }
    return Quantity.create(result);
  }
}