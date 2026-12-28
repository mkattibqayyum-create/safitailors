# Saifi Tailors Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. **Default Deny**: Every Firestore path is denied unless explicitly matched and authorized.
2. **PII Isolation**: Customer phone numbers, email addresses, and home addresses reside strictly in `/customers/{customerId}` and `/orders/{orderId}` (admin or order owner only). Public order tracking reads non-PII status projections from `/publicOrderStatus/{orderId}` using exact `get` lookup.
3. **Immutable Audit History**: `/customers/{customerId}/measurements/{measurementId}` is append-only (`allow update, delete: if false`).
4. **Protected Default Categories**: Built-in categories (`isDefault == true`, e.g. Shalwar Qameez, Pent Coat) cannot be deleted via client SDK.
5. **Verified Admin Access**: Bootstrapped admin email `kattibmalik@gmail.com` must have `request.auth.token.email_verified == true`.
6. **Temporal & ID Integrity**: All document IDs match `^[a-zA-Z0-9_\-]+$` (<= 128 chars), and all `createdAt` / `updatedAt` timestamps equal `request.time`.
7. **State & Terminal Locking**: Customers can only create online orders with `status == 'Pending Approval'` and `userId == request.auth.uid`; once an order reaches `'Delivered'`, only an admin can amend it.

## 2. The "Dirty Dozen" Attack Payloads
1. Unauthenticated read on `/customers/CUST-101` -> DENIED
2. Unauthenticated list on `/orders` -> DENIED
3. Spoofed admin email with `email_verified: false` -> DENIED
4. Shadow update injecting `isAdmin: true` into `/orders/ST-1001` -> DENIED
5. Invalid oversized ID `A * 200` on `/orders/{id}` -> DENIED
6. Measurement update attempt on `/customers/CUST-101/measurements/M-1` -> DENIED
7. Customer creating order with `status: 'Delivered'` instead of `'Pending Approval'` -> DENIED
8. Customer creating order with `userId` belonging to another user -> DENIED
9. Customer updating another user's order financial `amountPaid` field -> DENIED
10. Deleting a protected default garment category (`isDefault: true`) -> DENIED
11. Injecting client-forged `createdAt` timestamp not equal to `request.time` -> DENIED
12. Value poisoning: writing a 50KB string into `customerName` or a negative `totalCost` -> DENIED
