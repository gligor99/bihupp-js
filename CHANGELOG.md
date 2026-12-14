## Unreleased

- **Behaviour change:** `toString()` now ends every line with `\n`, including
  the last one. The payload is now byte-for-byte the same as Saša-b's
  `php-bihupp-qrcode` and `kotlin-bihupp-qrcode`. `lines()` is unchanged.
- **Fix:** `Amount.fromString` parses decimals correctly. `"98.6"` is now
  98.60 BAM (was 9.86) and `"1,50"` is 1.50 BAM (was 1 penny). Invalid input
  throws `BihuppValidationError` instead of producing a wrong amount.
- **Fix:** validation rejects amounts that are not whole, safe integers of
  pennies (`1.5`, `NaN`, `Infinity`), which used to produce malformed amount
  lines such as `0000000000001.5`.
- **Fix:** the parser keeps the sender block when the sender name is empty but
  other sender lines (such as the account) are filled, so it round-trips the
  same as Saša-b.
- **Fix:** an empty sender account is allowed (the bank fills it in), as in
  Saša-b.
- `Name.individual`, `AddressLine1.of` and `AddressLine2.of` trim the result,
  so an empty house number no longer leaves a trailing space.
- New: `isValidBihAccount()` and an opt-in `strictAccounts` option
  (`PaymentInstruction`, `validatePaymentInstruction`,
  `parsePaymentInstruction`, and `PaymentInstructionBuilder.withStrictAccountValidation()`)
  that requires exactly 16 digits with valid ISO 7064 MOD 97-10 check digits.
  `bihAccountSchema` is exported from `bihupp-js/zod`.
- Tests: Saša-b compatibility suite using the expected payloads from
  `kotlin-bihupp-qrcode`.

## 2.0.0

- **Breaking:** require Node.js 22 or newer (Node 18 and 20 are end-of-life).
- Bump dev tooling to vitest 5 and tsup 9.

## 1.0.0

- Initial BIHUPP10 implementation with:
  - Core `PaymentInstruction` value object and strict field ordering.
  - Parser for BIHUPP10 payload strings.
  - Zero-dependency validation (`validator.ts`).
  - Optional fluent `PaymentInstructionBuilder`.
  - Optional Zod v4 schema validation via the `bihupp-js/zod` entry point (`zod` is an optional peer dependency).
  - Vitest test suite and TypeScript typings.
