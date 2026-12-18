import { ADDRESS_STATE_NAMES_BY_CODE } from '@/constants/AddressStateNamesByCode';

const ADDRESS_STATE_CODES_BY_LOWERCASE_NAME = new Map(
  Object.entries(ADDRESS_STATE_NAMES_BY_CODE).map(([code, name]) => [
    name.toLowerCase(),
    code,
  ]),
);

const TWO_LETTER_CODE_PATTERN = /^[a-zA-Z]{2}$/;

// Returns '' for an empty state, the 2-letter code when the input is a code or
// a known US state / Canadian province name, and undefined when it is neither
export const normalizeAddressStateCode = (
  addressState: string,
): string | undefined => {
  const trimmedAddressState = addressState.trim();

  if (trimmedAddressState === '') {
    return '';
  }

  if (TWO_LETTER_CODE_PATTERN.test(trimmedAddressState)) {
    return trimmedAddressState.toUpperCase();
  }

  return ADDRESS_STATE_CODES_BY_LOWERCASE_NAME.get(
    trimmedAddressState.replace(/\s+/g, ' ').toLowerCase(),
  );
};
