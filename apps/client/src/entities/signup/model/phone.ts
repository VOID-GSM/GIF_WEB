// 휴대전화번호는 숫자만 받아 보기 좋게 하이픈을 붙여 보여 준다.
// 서버 검사(ExternalProfileService.normalizePhone)와 같은 규칙으로 미리 확인한다.
// - 한국 01[016789] 10~11자리, 일본 0[789]0 11자리
// - 국가번호 +82(한국)·+81(일본)는 앞자리 0으로 바꾼다(+82 010-… 처럼 0을 같이 써도 된다)
// +82 010-1234-5678 = 13자리
const MAX_PHONE_DIGITS = 13;
const KOREA_MOBILE_PATTERN = /^01[016789]\d{7,8}$/;
const JAPAN_MOBILE_PATTERN = /^0[789]0\d{8}$/;
const COUNTRY_CODE_PATTERN = /^(82|81)0?(\d{9,10})$/;
const KOREA_COUNTRY_CODE = "82";

export const normalizePhoneNumber = (value: string) =>
  value.replace(/\D/g, "").slice(0, MAX_PHONE_DIGITS);

const formatNationalPhoneNumber = (digits: string) => {
  if (digits.length < 4) return digits;
  if (digits.length < 8) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  // 10자리(011-000-0000 등)는 3-3-4, 11자리는 3-4-4
  if (digits.length === 10) {
    return `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
};

export const formatPhoneNumber = (value: string) => {
  const digits = normalizePhoneNumber(value);
  // 국내 번호는 0으로 시작하므로 8로 시작하면 국가번호(+82·+81)로 본다.
  if (!digits.startsWith("8")) return formatNationalPhoneNumber(digits);

  const countryCode = digits.slice(0, 2);
  const rest = digits.slice(2);
  if (!rest) return `+${countryCode}`;
  // 앞자리 0 없이 쓴 번호(+82 10-…)는 0을 붙여 자른 뒤 다시 뗀다.
  const national = rest.startsWith("0")
    ? formatNationalPhoneNumber(rest)
    : formatNationalPhoneNumber(`0${rest}`).slice(1);
  return `+${countryCode} ${national}`;
};

// 서버에 보내고 검사할 국내 형식 번호. 형식에 맞지 않으면 null.
export const toNationalPhoneNumber = (value: string) => {
  const digits = normalizePhoneNumber(value);
  const countryCode = COUNTRY_CODE_PATTERN.exec(digits);
  if (countryCode) {
    const national = `0${countryCode[2]}`;
    const mobilePattern =
      countryCode[1] === KOREA_COUNTRY_CODE
        ? KOREA_MOBILE_PATTERN
        : JAPAN_MOBILE_PATTERN;
    return mobilePattern.test(national) ? national : null;
  }
  return KOREA_MOBILE_PATTERN.test(digits) || JAPAN_MOBILE_PATTERN.test(digits)
    ? digits
    : null;
};

export const isValidPhoneNumber = (value: string) =>
  toNationalPhoneNumber(value) !== null;
