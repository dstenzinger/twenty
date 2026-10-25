import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';
import { viewsFromObjectMetadataItemFamilySelector } from '@/views/states/selectors/viewsFromObjectMetadataItemFamilySelector';

// Same source the view picker lists from: the object's non-widget views, by position.
export const useFindViewIdByName = (objectMetadataItemId: string) => {
  const viewsOnObject = useAtomFamilySelectorValue(
    viewsFromObjectMetadataItemFamilySelector,
    { objectMetadataItemId },
  );

  const findViewIdByName = (viewName: string): string | undefined => {
    const normalizedName = viewName.trim().toLowerCase();

    return viewsOnObject.find(
      (view) => view.name.trim().toLowerCase() === normalizedName,
    )?.id;
  };

  return { findViewIdByName };
};
