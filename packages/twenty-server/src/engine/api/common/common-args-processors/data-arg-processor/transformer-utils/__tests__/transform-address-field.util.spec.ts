import { transformAddressField } from 'src/engine/api/common/common-args-processors/data-arg-processor/transformer-utils/transform-address-field.util';

describe('transformAddressField', () => {
  it('should return null when value is null', () => {
    const result = transformAddressField(null);

    expect(result).toBeNull();
  });

  it('should return an empty object when value is an empty object', () => {
    const result = transformAddressField({});

    expect(result).toEqual({});
  });

  it('should preserve undefined for fields that are not provided', () => {
    const result = transformAddressField({
      addressStreet1: '123 Main St',
      addressCity: 'San Francisco',
    });

    expect(result).toEqual({
      addressStreet1: '123 Main St',
      addressCity: 'San Francisco',
    });
  });

  it('should handle mixed null, undefined, and valid values', () => {
    const result = transformAddressField({
      addressStreet1: '123 Main St',
      addressStreet2: null,
      addressCity: 'San Francisco',
      addressLat: 37.7749,
      addressLng: null,
    });

    expect(result).toEqual({
      addressStreet1: '123 Main St',
      addressStreet2: null,
      addressCity: 'San Francisco',
      addressLat: 37.7749,
      addressLng: null,
    });
  });

  it.each([
    ['fl', 'FL'],
    [' Tx ', 'TX'],
    ['mh', 'MH'],
    ['Florida', 'FL'],
    ['NEW YORK', 'NY'],
    ['Ontario', 'ON'],
    ['quebec', 'QC'],
  ])('should normalize addressState "%s" to "%s"', (addressState, expected) => {
    expect(transformAddressField({ addressState })).toEqual({
      addressState: expected,
    });
  });

  it('should turn an empty addressState into null', () => {
    expect(transformAddressField({ addressState: '' })).toEqual({
      addressState: null,
    });
    expect(transformAddressField({ addressState: '   ' })).toEqual({
      addressState: null,
    });
  });
});
