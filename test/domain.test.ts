import { describe, expect, it } from "vitest";
import {
  BulkDiscountPricingPolicy,
  CustomFurniture,
  DomainError,
  Money,
  OrderLine,
  Quantity,
  SalesOrder,
  StandardFurniture,
  StandardPricingPolicy,
} from "../domain";

describe("S1 Furniture ERP — Domain Layer", () => {
  it("1. creates valid Money and prevents negative values", () => {
    const m = Money.create(150.556, "try");
    expect(m.amount).toBe(150.56);
    expect(m.currency).toBe("TRY");
    expect(() => Money.create(-10, "TRY")).toThrow(DomainError);
  });

  it("2. throws error when adding Money with different currencies", () => {
    const tryMoney = Money.create(100, "TRY");
    const usdMoney = Money.create(100, "USD");
    expect(() => tryMoney.add(usdMoney)).toThrow(DomainError);
  });

  it("3. creates valid positive integer Quantity and rejects zero/decimals", () => {
    const q = Quantity.create(3);
    expect(q.value).toBe(3);
    expect(() => Quantity.create(0)).toThrow(DomainError);
    expect(() => Quantity.create(2.5)).toThrow(DomainError);
  });

  it("4. calculates standard pricing without discount", () => {
    const policy = new StandardPricingPolicy();
    const total = policy.calculateLineTotal(Money.create(500), Quantity.create(4));
    expect(total.amount).toBe(2000);
  });

  it("5. applies bulk discount when quantity meets or exceeds threshold", () => {
    const policy = new BulkDiscountPricingPolicy(5, 0.2);
    const discounted = policy.calculateLineTotal(Money.create(1000), Quantity.create(5));
    const regular = policy.calculateLineTotal(Money.create(1000), Quantity.create(4));
    expect(discounted.amount).toBe(4000);
    expect(regular.amount).toBe(4000);
  });

  it("6. computes polymorphic production hours for Standard vs Custom furniture", () => {
    const chair = new StandardFurniture("F1", "Oak Chair", Money.create(1200), "CHR-01");
    const customTable = new CustomFurniture("F2", "Epoxy Dining Table", Money.create(8500), "Walnut", 1.5);
    expect(chair.getProductionHours()).toBe(4);
    expect(customTable.getProductionHours()).toBe(9);
  });

  it("7. calculates total price across multiple order lines", () => {
    const order = new SalesOrder("SO-101");
    const chair = new StandardFurniture("F1", "Chair", Money.create(1000), "CHR-01");
    const desk = new CustomFurniture("F2", "Desk", Money.create(3000), "Oak", 2);

    order.addLine(new OrderLine(chair, Quantity.create(2)));
    order.addLine(new OrderLine(desk, Quantity.create(1)));

    const total = order.calculateTotal(new StandardPricingPolicy());
    expect(total.amount).toBe(5000);
  });

  it("8. confirms a draft SalesOrder and generates a WorkOrder with summed hours", () => {
    const order = new SalesOrder("SO-102");
    const chair = new StandardFurniture("F1", "Chair", Money.create(1000), "CHR-01");
    order.addLine(new OrderLine(chair, Quantity.create(3)));

    const workOrder = order.confirm("WO-501");
    expect(order.status).toBe("CONFIRMED");
    expect(workOrder.salesOrderId).toBe("SO-102");
    expect(workOrder.estimatedHours).toBe(12);
    expect(workOrder.status).toBe("PENDING");
  });

  it("9. prevents confirming an empty SalesOrder", () => {
    const order = new SalesOrder("SO-103");
    expect(() => order.confirm("WO-502")).toThrow(DomainError);
  });

  it("10. prevents adding lines after SalesOrder is confirmed", () => {
    const order = new SalesOrder("SO-104");
    const chair = new StandardFurniture("F1", "Chair", Money.create(1000), "CHR-01");
    order.addLine(new OrderLine(chair, Quantity.create(1)));
    order.confirm("WO-503");

    expect(() => order.addLine(new OrderLine(chair, Quantity.create(1)))).toThrow(DomainError);
  });

  it("11. enforces valid WorkOrder lifecycle transitions", () => {
    const order = new SalesOrder("SO-105");
    const chair = new StandardFurniture("F1", "Chair", Money.create(1000), "CHR-01");
    order.addLine(new OrderLine(chair, Quantity.create(1)));
    const wo = order.confirm("WO-504");

    expect(() => wo.completeProduction()).toThrow(DomainError);
    wo.startProduction();
    expect(wo.status).toBe("IN_PROGRESS");
    wo.completeProduction();
    expect(wo.status).toBe("COMPLETED");
  });

  it("12. cancels a SalesOrder and prevents duplicate cancellation", () => {
    const order = new SalesOrder("SO-106");
    order.cancel();
    expect(order.status).toBe("CANCELLED");
    expect(() => order.cancel()).toThrow(DomainError);
  });
});