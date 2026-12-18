import { type INDEX_LAYOUT } from '@/leedon/index-layout/constants/IndexLayout';

export type IndexLayout = (typeof INDEX_LAYOUT)[keyof typeof INDEX_LAYOUT];
