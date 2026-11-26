import { Money, Quantity } from "./value-objects";

export interface PricingPolicy {
  calculateLineTotal(unitPrice: Money, quantity: Quantity): Money;
}

export class StandardPricingPolicy implements PricingPolicy {
  calculateLineTotal(unitPrice: Money, quantity: Quantity): Money {
    return unitPrice.multiply(quantity.value);
  }
}

export class BulkDiscountPricingPolicy implements PricingPolicy {
  constructor(
    private readonly minQuantity: number = 5,
    private readonly discountRate: number = 0.1
  ) {
    if (minQuantity < 2) {
      throw new DomainError("Bulk discount minimum quantity must be at least 2.");
    }
    if (discountRate <= 0 || discountRate >= 1) {
      throw new DomainError("Discount rate must be between 0 and 1.");
    }
  }

  calculateLineTotal(unitPrice: Money, quantity: Quantity): Money {
    const rawTotal = unitPrice.multiply(quantity.value);
    if (quantity.value >= this.minQuantity) {
      return rawTotal.multiply(1 - this.discountRate);
    }
    return rawTotal;
  }
}