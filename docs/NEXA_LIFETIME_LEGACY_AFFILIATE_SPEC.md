# NEXA LIFETIME & LEGACY AFFILIATE SPEC (V3.7)

> **Trạng thái**: `DRAFT_DISABLED` (`legacyTransferEnabled: false`) · Phiên bản `3.7.0-universal-legacy-store`

## 1. Lifetime Affiliate (kế thừa V3.6)
- Ghi nhận cấp tài khoản (`lockedAtAccountLevel: true`), không phụ thuộc cookie, không tự ghi đè, chặn tự giới thiệu.
- Chỉ hỗ trợ `F1_DIRECT`; **khóa hoàn toàn** `F2`, đa cấp, `NEXA Coin`, rút tiền mặt (`realPayoutVnd = 0`).
- Tách bạch rõ 3 nguồn lợi ích trong `calculateRewardBudget(...)`: lợi ích gian hàng (`storeBenefitVnd`), hạng thành viên (`membershipRewardVnd`), affiliate trực tiếp (`directAffiliateVnd`).

## 2. Legacy Rights Engine (9 trạng thái chuẩn)
```
NOT_CONFIGURED
  → BENEFICIARY_NOMINATED
  → CLAIM_SUBMITTED
  → UNDER_REVIEW
  → DOCUMENT_VERIFIED
  → DISPUTED (khóa phê duyệt!)
  → APPROVED
  → REJECTED
  → TRANSFER_COMPLETED (KHÓA FAIL-CLOSED khi legacyTransferEnabled === false)
```

## 3. Rào chắn pháp lý & bảo mật bất biến
1. Việc chỉ định người thụ hưởng dự kiến **không** xác lập quyền thừa kế pháp lý (`confersLegalInheritance: false`).
2. Tách biệt rõ 4 nhóm quyền lợi: đã xác nhận (`earnedAndConfirmedDemoVnd`), chờ xử lý (`unpaidPendingDemoVnd`), tương lai chưa phát sinh, và quyền vận hành.
3. **Tuyệt đối không** chuyển giao mật khẩu, khóa đăng nhập, danh sách PII khách hàng hoặc quyền sở hữu khách hàng.
4. Không AI tự duyệt (`autoApprovedByAI: false`), không mua bán quyền affiliate, chặn tự thẩm định (`SELF_REVIEW_BLOCKED`).
5. Chống gửi trùng hồ sơ qua `antiDuplicateKey = ownerUserId::claimantUserId`.
6. Mọi liên hệ người thụ hưởng trong hồ sơ đều được che mờ (`contactMask`).
7. Mọi thao tác đều ghi Audit Log.

## 4. API & RBAC
- `GET /api/legacy/profile` — yêu cầu auth, chỉ trả hồ sơ của chính user (ẩn `antiDuplicateKey`).
- `POST /api/legacy/nominate` — yêu cầu auth + `legalNoticeAccepted: true`, chặn khi đang `DISPUTED`.
- `POST /api/legacy/claims` — yêu cầu auth, chặn tự claim & trùng claim.
- `POST /api/admin/legacy/:id/review` — chỉ `superadmin | admin | compliance`; chặn `APPROVED` khi `DISPUTED`; chặn cứng `TRANSFER_COMPLETED` (`LEGACY_TRANSFER_DISABLED`).
