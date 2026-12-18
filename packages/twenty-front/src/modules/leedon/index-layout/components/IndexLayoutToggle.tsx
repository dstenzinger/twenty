import { t } from '@lingui/core/macro';
import { IconLayoutSidebarRight, IconTable } from 'twenty-ui/icon';
import { SegmentedControl } from 'twenty-ui/primitives/input';

import { INDEX_LAYOUT } from '@/leedon/index-layout/constants/IndexLayout';
import { type IndexLayout } from '@/leedon/index-layout/types/IndexLayout';

type IndexLayoutToggleProps = {
  value: IndexLayout;
  onValueChange: (layout: IndexLayout) => void;
};

export const IndexLayoutToggle = ({
  value,
  onValueChange,
}: IndexLayoutToggleProps) => {
  const options = [
    {
      value: INDEX_LAYOUT.SPLIT,
      label: t`Split`,
      startIcon: <IconLayoutSidebarRight size={14} />,
    },
    {
      value: INDEX_LAYOUT.TABLE,
      label: t`Table`,
      startIcon: <IconTable size={14} />,
    },
  ];

  return (
    <SegmentedControl<IndexLayout>
      aria-label={t`Layout`}
      itemWidth="content"
      options={options}
      value={value}
      onValueChange={onValueChange}
    />
  );
};
