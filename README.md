Scenario: S1 – Furniture ERP

# Project 04 — Object-Oriented Mobile App (Milestone 1)

This repository contains the Milestone 1 (`m1`) domain layer, class diagram v1, and unit tests for the **S1 – Furniture ERP** scenario.

## Architecture Overview
- **`docs/class-diagram.md`**: UML Class Diagram v1 (Mermaid format).
- **`domain/`**: Pure TypeScript domain layer without UI dependencies (Value Objects, Entities, Policies, and Domain Errors).
- **`test/`**: Automated unit tests verifying domain invariants, pricing rules, and order state transitions.

## Running Tests
```bash
npm install
npm test