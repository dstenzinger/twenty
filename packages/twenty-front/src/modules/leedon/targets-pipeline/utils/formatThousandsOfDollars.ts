// Revenue and EBITDA are stored in $000s
export const formatThousandsOfDollars = (valueInThousands: number) => {
  const absoluteValue = Math.abs(valueInThousands);

  if (absoluteValue >= 1_000_000) {
    return `$${(valueInThousands / 1_000_000).toFixed(1)}B`;
  }

  if (absoluteValue >= 1_000) {
    return `$${(valueInThousands / 1_000).toFixed(1)}M`;
  }

  return `$${Math.round(valueInThousands)}K`;
};
