# Class Diagram v1 — S1 Furniture ERP

```mermaid
classDiagram
    class DomainError {
        <<Error>>
        +string message
    }

    class Money {
        -number amount
        -string currency
        +create(amount, currency) Money
        +add(other: Money) Money
        +multiply(factor: number) Money
        +equals(other: Money) boolean
    }

    class Quantity {
        -number value
        +create(value: number) Quantity
        +add(other: Quantity) Quantity
        +subtract(other: Quantity) Quantity
    }

    class PricingPolicy {
        <<interface>>
        +calculateLineTotal(unitPrice: Money, qty: Quantity) Money
    }

    class StandardPricingPolicy {
        +calculateLineTotal(unitPrice: Money, qty: Quantity) Money
    }

    class BulkDiscountPricingPolicy {
        -number threshold
        -number discountRate
        +calculateLineTotal(unitPrice: Money, qty: Quantity) Money
    }

    class FurnitureItem {
        <<abstract>>
        +string id
        +string name
        +Money basePrice
        +abstract getProductionHours() number
    }

    class StandardFurniture {
        +string sku
        +getProductionHours() number
    }

    class CustomFurniture {
        +string material
        +number complexityFactor
        +getProductionHours() number
    }

    class OrderLine {
        +FurnitureItem item
        +Quantity quantity
        +getTotal(policy: PricingPolicy) Money
    }

    class SalesOrder {
        +string id
        +SalesOrderStatus status
        -OrderLine[] lines
        +addLine(line: OrderLine) void
        +calculateTotal(policy: PricingPolicy) Money
        +confirm() WorkOrder
        +cancel() void
    }

    class WorkOrder {
        +string id
        +string salesOrderId
        +WorkOrderStatus status
        +number estimatedHours
        +startProduction() void
        +completeProduction() void
    }

    PricingPolicy <|.. StandardPricingPolicy
    PricingPolicy <|.. BulkDiscountPricingPolicy
    FurnitureItem <|-- StandardFurniture
    FurnitureItem <|-- CustomFurniture
    OrderLine --> FurnitureItem
    OrderLine --> Quantity
    SalesOrder *-- OrderLine
    SalesOrder ..> PricingPolicy
    SalesOrder ..> WorkOrder : creates on confirm