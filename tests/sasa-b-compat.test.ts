/**
 * Compatibility with the Saša-b reference libraries.
 *
 * Every expected payload below is copied from the test suite of
 * https://github.com/sasa-b/kotlin-bihupp-qrcode
 * (lib/src/test/kotlin/tech/sco/bihupp/payment/PaymentInstructionTest.kt).
 * The PHP library (sasa-b/php-bihupp-qrcode) produces the same format:
 * 23 lines, each one ending with "\n".
 */
import { describe, it, expect } from "vitest";
import {
  PaymentInstruction,
  parsePaymentInstruction,
  Name,
  AddressLine1,
  AddressLine2,
  Amount,
  PaymentPurpose,
  PaymentPriority,
  PhoneNumber,
  RecipientAccount,
  type Recipient,
  type Sender,
} from "../src/index.js";

const EMPTY_PUBLIC_REVENUE = ["", "", "", "", "", "", "", ""];

function payload(lines: string[]): string {
  expect(lines).toHaveLength(23);
  return lines.map((line) => `${line}\n`).join("");
}

function sender(name: Name = Name.individual("Marko", "Marković")): Sender {
  return {
    name,
    address: {
      addressLine1: AddressLine1.of("Ulica Meše Selimovića", "12"),
      addressLine2: AddressLine2.of("78000", "Banja Luka"),
    },
    account: { value: "1234567890123456" },
  };
}

function recipient(name: Name = Name.individual("Pero", "Perić")): Recipient {
  return {
    name,
    address: {
      addressLine1: AddressLine1.of("Titova", "1"),
      addressLine2: AddressLine2.of("71000", "Sarajevo"),
    },
    account: RecipientAccount.of({ value: "9876543210987654" }),
  };
}

const waterBillRecipient: Recipient = {
  name: Name.of("VODOVOD MOSTAR"),
  address: {
    addressLine1: AddressLine1.of("ALEKSE ŠANTIĆA", ""),
    addressLine2: AddressLine2.of("88000", "MOSTAR"),
  },
  account: RecipientAccount.of({ value: "1010000236542719" }),
};

describe("Saša-b compatibility: payload output", () => {
  it("standard payment with sender", () => {
    const instruction = new PaymentInstruction({
      sender: sender(),
      recipient: recipient(),
      purpose: PaymentPurpose.of("Invoice payment"),
      reference: { value: "INV2024001" },
      amount: Amount.fromString("10000"),
    });

    expect(instruction.toString()).toBe(
      payload([
        "BIHUPP10",
        "Marko Marković",
        "Ulica Meše Selimovića 12",
        "78000 Banja Luka",
        "",
        "Invoice payment",
        "INV2024001",
        "Pero Perić",
        "Titova 1",
        "71000 Sarajevo",
        "1234567890123456",
        "9876543210987654",
        "000000000010000",
        "BAM",
        "N",
        ...EMPTY_PUBLIC_REVENUE,
      ]),
    );
  });

  it("public revenue payment", () => {
    const instruction = new PaymentInstruction({
      sender: sender(Name.business("Example Company d.o.o.")),
      recipient: recipient(Name.business("Trezor")),
      purpose: PaymentPurpose.of("Tax payment"),
      reference: null,
      amount: Amount.fromString("500000"),
      publicRevenue: {
        senderTaxId: "0101990123456",
        paymentType: "3",
        revenueType: "712115",
        taxPeriodStartDate: "01012024",
        taxPeriodEndDate: "31122024",
        municipalCode: "077",
        budgetOrgCode: "1200200",
        paymentReference: "7110578163",
      },
    });

    expect(instruction.toString()).toBe(
      payload([
        "BIHUPP10",
        "Example Company d.o.o.",
        "Ulica Meše Selimovića 12",
        "78000 Banja Luka",
        "",
        "Tax payment",
        "",
        "Trezor",
        "Titova 1",
        "71000 Sarajevo",
        "1234567890123456",
        "9876543210987654",
        "000000000500000",
        "BAM",
        "N",
        "0101990123456",
        "3",
        "712115",
        "01012024",
        "31122024",
        "077",
        "1200200",
        "7110578163",
      ]),
    );
  });

  it("water bill with sender, urgent, address without house number", () => {
    const instruction = new PaymentInstruction({
      sender: {
        name: Name.individual("DENISA", "KOVAČEVIĆ-BATIĆ"),
        address: {
          addressLine1: AddressLine1.of("ŠARAJEVSKA ULICA", "43"),
          addressLine2: AddressLine2.of("78000", "BANJA LUKA"),
        },
        account: { value: "1995320021237616" },
      },
      recipient: waterBillRecipient,
      purpose: PaymentPurpose.of("Troškovi vode za 6. mjesec"),
      reference: { value: "1445-26554-11222" },
      amount: Amount.fromString("9862"),
      paymentPriority: PaymentPriority.urgent(),
    });

    expect(instruction.toString()).toBe(
      payload([
        "BIHUPP10",
        "DENISA KOVAČEVIĆ-BATIĆ",
        "ŠARAJEVSKA ULICA 43",
        "78000 BANJA LUKA",
        "",
        "Troškovi vode za 6. mjesec",
        "1445-26554-11222",
        "VODOVOD MOSTAR",
        "ALEKSE ŠANTIĆA",
        "88000 MOSTAR",
        "1995320021237616",
        "1010000236542719",
        "000000000009862",
        "BAM",
        "D",
        ...EMPTY_PUBLIC_REVENUE,
      ]),
    );
  });

  it("water bill with empty sender name/address but sender account", () => {
    const instruction = new PaymentInstruction({
      sender: {
        name: Name.of(""),
        address: {
          addressLine1: AddressLine1.of("", ""),
          addressLine2: AddressLine2.of("", ""),
        },
        account: { value: "1995320021237616" },
      },
      recipient: waterBillRecipient,
      purpose: PaymentPurpose.of("Troškovi vode za 6. mjesec"),
      reference: { value: "1445-26554-11222" },
      amount: Amount.fromString("9862"),
      paymentPriority: PaymentPriority.urgent(),
    });

    const expected = payload([
      "BIHUPP10",
      "",
      "",
      "",
      "",
      "Troškovi vode za 6. mjesec",
      "1445-26554-11222",
      "VODOVOD MOSTAR",
      "ALEKSE ŠANTIĆA",
      "88000 MOSTAR",
      "1995320021237616",
      "1010000236542719",
      "000000000009862",
      "BAM",
      "D",
      ...EMPTY_PUBLIC_REVENUE,
    ]);

    expect(instruction.toString()).toBe(expected);

    // Parsing must keep the sender account and regenerate the same payload.
    const parsed = parsePaymentInstruction(expected);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.instruction.sender?.account.value).toBe("1995320021237616");
    expect(new PaymentInstruction(parsed.instruction).toString()).toBe(expected);
  });

  it("every field at its maximum length", () => {
    const maxName = "Aa".repeat(25); // 50
    const maxAddr1 = "Aa".repeat(25); // 50
    const maxAddr2 = "Aa".repeat(12) + "A"; // 25
    const maxPurpose = "Aa".repeat(55); // 110
    const maxReference = "Aa".repeat(15); // 30
    const accounts = Array.from({ length: 20 }, () => ({
      value: "1234567890123456",
    }));

    const instruction = new PaymentInstruction({
      sender: {
        name: Name.of(maxName),
        address: {
          addressLine1: AddressLine1.of(maxAddr1, ""),
          addressLine2: AddressLine2.of(maxAddr2, ""),
        },
        account: { value: "1234567890123456" },
        phoneNumber: PhoneNumber.of("+12345678901234"),
      },
      recipient: {
        name: Name.of(maxName),
        address: {
          addressLine1: AddressLine1.of(maxAddr1, ""),
          addressLine2: AddressLine2.of(maxAddr2, ""),
        },
        account: RecipientAccount.fromList(accounts),
      },
      purpose: PaymentPurpose.of(maxPurpose),
      reference: { value: maxReference },
      amount: Amount.fromString("123456789012345"),
      publicRevenue: {
        senderTaxId: "1234567890123",
        paymentType: "0",
        revenueType: "123456",
        taxPeriodStartDate: "12052023",
        taxPeriodEndDate: "12052024",
        municipalCode: "123",
        budgetOrgCode: "1234567",
        paymentReference: "1234567890",
      },
    });

    expect(instruction.toString()).toBe(
      payload([
        "BIHUPP10",
        maxName,
        maxAddr1,
        maxAddr2,
        "+12345678901234",
        maxPurpose,
        maxReference,
        maxName,
        maxAddr1,
        maxAddr2,
        "1234567890123456",
        accounts.map((a) => a.value).join(","),
        "123456789012345",
        "BAM",
        "N",
        "1234567890123",
        "0",
        "123456",
        "12052023",
        "12052024",
        "123",
        "1234567",
        "1234567890",
      ]),
    );
  });
});

describe("Saša-b compatibility: amounts", () => {
  // Cases from kotlin-bihupp-qrcode AmountTest.kt.
  it.each([
    ["10000", 10000],
    ["0100", 100],
    ["100.00", 10000],
    ["123456789012345", 123456789012345],
  ])("fromString(%j) = %i pennies", (input, pennies) => {
    expect(Amount.fromString(input).pennies).toBe(pennies);
  });

  it("fromBAM(123.45) = 12345 pennies", () => {
    expect(Amount.fromBAM(123.45).pennies).toBe(12345);
  });

  it("rejects invalid characters", () => {
    expect(() => Amount.fromString("100@00")).toThrow();
  });

  it("rejects more than 15 digits", () => {
    expect(
      () =>
        new PaymentInstruction({
          recipient: recipient(),
          purpose: PaymentPurpose.of("x"),
          amount: Amount.fromString("1000000000000000"), // 16 digits, still a safe integer
        }),
    ).toThrow(/15 digits/);
  });
});
