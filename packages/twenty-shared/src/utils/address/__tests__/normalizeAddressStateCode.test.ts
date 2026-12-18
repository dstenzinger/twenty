import { normalizeAddressStateCode } from '@/utils/address/normalizeAddressStateCode';

describe('normalizeAddressStateCode', () => {
  it('should uppercase a 2-letter code', () => {
    expect(normalizeAddressStateCode('fl')).toBe('FL');
    expect(normalizeAddressStateCode(' Tx ')).toBe('TX');
  });

  it('should keep unknown 2-letter codes', () => {
    expect(normalizeAddressStateCode('mh')).toBe('MH');
  });

  it('should map US state and Canadian province names case-insensitively', () => {
    expect(normalizeAddressStateCode('Florida')).toBe('FL');
    expect(normalizeAddressStateCode('new  YORK')).toBe('NY');
    expect(normalizeAddressStateCode('district of columbia')).toBe('DC');
    expect(normalizeAddressStateCode('Ontario')).toBe('ON');
    expect(normalizeAddressStateCode('British Columbia')).toBe('BC');
  });

  it('should return an empty string for an empty state', () => {
    expect(normalizeAddressStateCode('')).toBe('');
    expect(normalizeAddressStateCode('   ')).toBe('');
  });

  it('should return undefined for anything else', () => {
    expect(normalizeAddressStateCode('Maharashtra')).toBeUndefined();
    expect(normalizeAddressStateCode('F')).toBeUndefined();
    expect(normalizeAddressStateCode('FLA')).toBeUndefined();
    expect(normalizeAddressStateCode('F1')).toBeUndefined();
  });
});
