import {
  formatArPhoneDisplay,
  formatDniDisplay,
  normalizeArPhone,
  normalizeDigits,
  normalizeSpaces,
  sanitizeInstagramInput,
  sanitizePhoneInput,
  validateAge,
  validateArWhatsapp,
  validateBrandName,
  validateDni,
  validateFullName,
  validateInstagramHandle,
  validateShortText,
  validateStandPin,
  validateStandProposal,
} from "@/lib/validators";

describe("Validadores estrictos de Tokyo Street", () => {
  it("normaliza espacios y dígitos correctamente", () => {
    expect(normalizeSpaces("  Sofía   Morales  ")).toBe("Sofía Morales");
    expect(normalizeDigits("41.823.904-A")).toBe("41823904");
    expect(sanitizePhoneInput("+54 (381) 555-1234 abc!")).toBe(
      "+54 (381) 555-1234 ",
    );
  });

  it("valida nombres reales y rechaza números, símbolos o basura", () => {
    expect(
      validateFullName("Sofía Morales", { requireLastName: true }),
    ).toBeNull();
    expect(
      validateFullName("María José O'Connor", { requireLastName: true }),
    ).toBeNull();
    expect(validateFullName("Sofía", { requireLastName: true })).not.toBeNull();
    expect(
      validateFullName("Sofía 123", { requireLastName: true }),
    ).not.toBeNull();
    expect(
      validateFullName("AAAA BBBB", { requireLastName: true }),
    ).not.toBeNull();
    expect(validateFullName("", { requireLastName: true })).not.toBeNull();
  });

  it("valida DNI argentino real (7 a 9 dígitos) y rechaza secuencias falsas", () => {
    expect(validateDni("41823904")).toBeNull();
    expect(validateDni("41.823.904")).toBeNull();
    expect(validateDni("9512345")).toBeNull();
    expect(formatDniDisplay("41823904")).toBe("41.823.904");

    expect(validateDni("123456")).not.toBeNull();
    expect(validateDni("12345678")).not.toBeNull();
    expect(validateDni("87654321")).not.toBeNull();
    expect(validateDni("11111111")).not.toBeNull();
    expect(validateDni("0005000")).not.toBeNull();
  });

  it("normaliza y valida teléfonos WhatsApp argentinos reales", () => {
    expect(normalizeArPhone("+54 9 381 555-1234")).toBe("3815551234");
    expect(normalizeArPhone("0381 15 555-1234")).toBe("3815551234");
    expect(formatArPhoneDisplay("3815551234")).toBe("+54 9 381 555-1234");
    expect(formatArPhoneDisplay("1145678901")).toBe("+54 9 11 4567-8901");

    expect(validateArWhatsapp("381 555-1234")).toBeNull();
    expect(validateArWhatsapp("+54 9 11 4567-8901")).toBeNull();

    expect(validateArWhatsapp("381 1111111")).not.toBeNull();
    expect(validateArWhatsapp("999 555 1234")).not.toBeNull();
    expect(validateArWhatsapp("12345")).not.toBeNull();
  });

  it("valida PIN numérico de 6 dígitos en /stand", () => {
    expect(validateStandPin("482915")).toBeNull();
    expect(validateStandPin("48291")).toContain("Falta 1 dígito");
    expect(validateStandPin("482")).toContain("Faltan 3 dígitos");
    expect(validateStandPin("111111")).not.toBeNull();
    expect(validateStandPin("000000")).not.toBeNull();
    expect(validateStandPin("")).not.toBeNull();
  });

  it("valida marca, Instagram, propuesta de stand, edad y textos breves", () => {
    expect(validateBrandName("Kitsune Store")).toBeNull();
    expect(validateBrandName("https://spam.com")).not.toBeNull();

    expect(
      sanitizeInstagramInput("https://www.instagram.com/tokyostreet.tuc/"),
    ).toBe("@tokyostreet.tuc");
    expect(
      validateInstagramHandle("@tokyostreet.tuc", { required: true }),
    ).toBeNull();
    expect(
      validateInstagramHandle("bad..user", { required: true }),
    ).not.toBeNull();

    expect(
      validateStandProposal(
        "Remeras anime estampadas, pines esmaltados, stickers y llaveros originales",
      ),
    ).toBeNull();
    expect(validateStandProposal("cosas")).not.toBeNull();

    expect(validateAge("18", 13)).toBeNull();
    expect(validateAge("11", 13)).not.toBeNull();

    expect(validateShortText("Gurenge — Demon Slayer", "Tema")).toBeNull();
    expect(validateShortText("", "Tema")).not.toBeNull();
  });
});
