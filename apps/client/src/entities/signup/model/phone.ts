// 휴대전화번호는 숫자만 받고 010-0000-0000 형태로 보여 준다.
// 서버 검사(^01[016789]\d{7,8}$)와 같은 규칙으로 미리 확인한다.
const MAX_PHONE_DIGITS = 11;
const PHONE_PATTERN = /^01[016789]\d{7,8}$/;

export const normalizePhoneNumber = (value: string) =>
  value.replace(/\D/g, "").slice(0, MAX_PHONE_DIGITS);

export const formatPhoneNumber = (value: string) => {
  const digits = normalizePhoneNumber(value);
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  // 10자리(011-000-0000 등)는 3-3-4, 11자리는 3-4-4
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
};

export const isValidPhoneNumber = (value: string) =>
  PHONE_PATTERN.test(normalizePhoneNumber(value));
