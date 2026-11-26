import { DomainError } from "./errors";
import { PricingPolicy } from "./policies";
import { Money, Quantity } from "./value-objects";

export abstract class FurnitureItem {
  constructor(
    public readonly id: string,
    public readonly name: string,
    public readonly basePrice: Money
  ) {
    if (!id.trim() || !name.trim()) {
      throw new DomainError("FurnitureItem id and name are required.");
    }
  }

  abstract getProductionHours(): number;
}

export class StandardFurniture extends FurnitureItem {
  constructor(
    id: string,
    name: string,
    basePrice: Money,
    public readonly sku: string
  ) {
    super(id, name, basePrice);
    if (!sku.trim()) {
      throw new DomainError("SKU is required for StandardFurniture.");
    }
  }

  getProductionHours(): number {
    return 4;
  }
}

export class CustomFurniture extends FurnitureItem {
  constructor(
    id: string,
    name: string,
    basePrice: Money,
    public readonly material: string,
    public readonly complexityFactor: number
  ) {
    super(id, name, basePrice);
    if (!material.trim()) {
      throw new DomainError("Material is required for CustomFurniture.");
    }
    if (complexityFactor < 1) {
      throw new DomainError("Complexity factor must be at least 1.");
    }
  }

  getProductionHours(): number {
    return Math.ceil(6 * this.complexityFactor);
  }
}

export class OrderLine {
  constructor(
    public readonly item: FurnitureItem,
    public readonly quantity: Quantity
  ) {}

  getTotal(policy: PricingPolicy): Money {
    return policy.calculateLineTotal(this.item.basePrice, this.quantity);
  }

  getTotalProductionHours(): number {
    return this.item.getProductionHours() * this.quantity.value;
  }
}

export type WorkOrderStatus = "PENDING" | "IN_PROGRESS" | "COMPLETED";

export class WorkOrder {
  private _status: WorkOrderStatus = "PENDING";

  constructor(
    public readonly id: string,
    public readonly salesOrderId: string,
    public readonly estimatedHours: number
  ) {
    if (estimatedHours <= 0) {
      throw new DomainError("Estimated hours must be positive.");
    }
  }

  get status(): WorkOrderStatus {
    return this._status;
  }

  startProduction(): void {
    if (this._status !== "PENDING") {
      throw new DomainError("Can only start production from PENDING status.");
    }
    this._status = "IN_PROGRESS";
  }

  completeProduction(): void {
    if (this._status !== "IN_PROGRESS") {
      throw new DomainError("Can only complete production from IN_PROGRESS status.");
    }
    this._status = "COMPLETED";
  }
}

export type SalesOrderStatus = "DRAFT" | "CONFIRMED" | "CANCELLED";

export class SalesOrder {
  private _status: SalesOrderStatus = "DRAFT";
  private readonly _lines: OrderLine[] = [];

  constructor(public readonly id: string) {
    if (!id.trim()) {
      throw new DomainError("SalesOrder id cannot be empty.");
    }
  }

  get status(): SalesOrderStatus {
    return this._status;
  }

  get lines(): readonly OrderLine[] {
    return [...this._lines];
  }

  addLine(line: OrderLine): void {
    if (this._status !== "DRAFT") {
      throw new DomainError("Cannot modify lines of a non-draft order.");
    }
    this._lines.push(line);
  }

  calculateTotal(policy: PricingPolicy, currency: string = "TRY"): Money {
    return this._lines.reduce(
      (sum, line) => sum.add(line.getTotal(policy)),
      Money.create(0, currency)
    );
  }

  confirm(workOrderId: string): WorkOrder {
    if (this._status !== "DRAFT") {
      throw new DomainError("Only DRAFT orders can be confirmed.");
    }
    if (this._lines.length === 0) {
      throw new DomainError("Cannot confirm an empty SalesOrder.");
    }
    this._status = "CONFIRMED";
    const totalHours = this._lines.reduce(
      (sum, line) => sum + line.getTotalProductionHours(),
      0
    );
    return new WorkOrder(workOrderId, this.id, totalHours);
  }

  cancel(): void {
    if (this._status === "CANCELLED") {
      throw new DomainError("Order is already cancelled.");
    }
    this._status = "CANCELLED";
  }
}