import { GiftOutlined } from '@icons'
import iconPin from '../../assets/rewards/icon-pin.svg'

/** Gold-design rows use their Figma SVGs; board-only benefits reuse the closest project icon. */
export const BENEFIT_ICONS = {
  ...Object.fromEntries(
    Object.entries(import.meta.glob('../../assets/rewards/benefits/*.svg', { eager: true, import: 'default' })).map(
      ([path, url]) => [path.split('/').pop().replace('.svg', ''), url],
    ),
  ),
  'gold-trial': GiftOutlined,
  'area-preference': iconPin,
}
