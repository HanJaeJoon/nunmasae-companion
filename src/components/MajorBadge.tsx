import { useAppColors } from '@/lib/colors';
import { useSettings } from '@/lib/settings';
import { Badge } from './NewBadge';

/** 드러낸 주요 반전 사실에 붙는 호박색 표식. props 없음. 가린 사실에는 쓰지 않는다. */
export function MajorBadge() {
  const { t } = useSettings();
  const colors = useAppColors();
  return <Badge label={t('majorBadge')} background={colors.majorBg} ink={colors.majorInk} />;
}
