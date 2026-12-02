# Security Specification — OZCONECTA Firestore CMS

## 1. Data Invariants
1. Every document in `cms_pages/{pageId}`, `cms_home/{docId}`, and `cms_catalog/{itemId}` is writable exclusively by verified administrators (`isAdmin()` + `request.auth.token.email_verified == true`), and `updatedByUid` must equal `request.auth.uid`.
2. `createdAt` is immutable on update (`incoming().createdAt == existing().createdAt`) and must equal `request.time` on create. `updatedAt` must equal `request.time` on both create and update.
3. All document IDs (`pageId`, `docId`, `itemId`, `leadId`, `adminId`) must match `^[a-zA-Z0-9_-]+$` and be <= 128 chars.
4. Public visitors can submit leads (`leads/{leadId}` `create` only) with strict schema validation, but can NEVER read, list, update, or delete any document in `leads` (preventing PII exposure).
5. Admin list queries never invoke `get()` or `exists()` inside `allow list` rules (using verified admin email token check `isVerifiedAdminEmail()`).
6. Unbounded arrays are prohibited: every array field enforces `.size() <= MAX` and checks element type/shape where non-empty.

## 2. Dirty Dozen Attack Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated `update` on `cms_pages/home` -> Denied (`isAdmin()` fails).
2. Signed-in non-admin user `create` on `cms_pages/evil` -> Denied (`isAdmin()` fails).
3. Unverified email admin spoof (`email: "ozconecta@gmail.com"`, `email_verified: false`) -> Denied.
4. Shadow field injection on `cms_pages/home` (`isVerified: true` extra key) -> Denied (`keys().hasOnly(...)` / `affectedKeys().hasOnly(...)`).
5. Unauthenticated `get` or `list` on `leads` -> Denied (PII protection).
6. Signed-in non-admin `list` on `leads` -> Denied.
7. Oversized `id` poisoning (`cms_pages/` + 1500 chars) -> Denied (`isValidId()`).
8. Client-spoofed `createdAt` or `updatedAt` != `request.time` -> Denied.
9. Updating immutable `createdAt` or `isCore` mismatch on core page delete -> Denied.
10. Injecting 50 items into `geoFacts` array -> Denied (`.size() <= 15`).
11. Creating a `lead` with `name` > 120 chars or extra `adminNote` field -> Denied (`hasOnly`).
12. Deleting or mutating `admins/{uid}` as a non-admin -> Denied.
