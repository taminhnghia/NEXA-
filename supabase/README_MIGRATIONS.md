# NEXA LIFE — Supabase Migrations Guide & Checksums

> **Trạng thái hiện tại:** `PREPARED_NOT_EXECUTED`  
> Chưa có migration nào được chạy trên dự án Supabase thật. Tuyệt đối không chạy lên DB production khi chưa có bản sao lưu và phê duyệt rõ ràng từ Owner.

## Danh sách file & SHA-256 Checksum

| Thứ tự | File | SHA-256 | Mục đích |
| --- | --- | --- | --- |
| 1 | `001_nexa_core_schema.sql` | `25e060346fcbf6ed22f366376b376d789d5f8236a708e7df46897e8703bca052` | Core schema (profiles, catalog, inventory, orders, shops, reward ledger, audit) |
| 2 | `002_nexa_auth_connect.sql` | `3370e45c9dad0c2ba92cef8dee9a4c40722f5ebc8a7642a4648adf96a4cae96e` | PKCE state table + atomic `consume_oauth_pkce_state`, immutable `nexa_id`, Customer Connect consent triggers |
| 3 | `003_rls_cost_isolation.sql` | `e56cef75e408a2956f7391582776f3214e159a452604e23e5d072d78973a5950` | Deny-by-default RLS cho các bảng `001`, revoke `SELECT cost_vnd` từ `anon`/`authenticated`, view `public_skus` |

Kiểm tra lại checksum trước khi chạy:
```bash
sha256sum supabase/migrations/*.sql
```

## Quy trình Dry-run trên DB Staging / Branch

1. Tạo backup hoặc Supabase database branch thử nghiệm (tránh chạy trực tiếp lên DB có dữ liệu thật).
2. Chạy từng migration theo đúng thứ tự `001` → `002` → `003` trong transaction (`BEGIN; ... COMMIT;`) hoặc qua Supabase CLI (`supabase db push --dry-run`).
3. Xác minh RLS & cô lập giá vốn:
   - Role `anon` đọc `public_skus`: thành công, **không** có cột `cost_vnd`.
   - Role `anon` / `authenticated` đọc `skus.cost_vnd` trực tiếp: bị từ chối quyền.
   - Người dùng thường không thể sửa `roles`, `nexa_id`, hoặc `zalo_oa_explicit_consent_at`.
4. Xác minh Owner Bootstrap:
   - Gắn `NEXA_OWNER_AUTH_UID` (immutable UUID từ Supabase Auth) ở phía server.
   - Không cấp quyền `superadmin` dựa trên email do client tự gửi.

## Rollback Note

- Nếu migration thất bại trong `BEGIN; ... COMMIT;`, Postgres tự động rollback toàn bộ file đó.
- Trước khi nâng cấp `003` trên DB thật, lưu snapshot schema bằng `pg_dump --schema-only`.
- Không tự xóa cột hoặc dữ liệu `reward_ledger` / `audit_events` (append-only).
