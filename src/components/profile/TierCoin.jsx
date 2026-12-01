import coinBronze from '../../assets/rewards/tier-coin-bronze.png'
import coinSilver from '../../assets/rewards/tier-coin-silver.png'
import coinGold from '../../assets/rewards/tier-coin-gold.png'
import coinPlatinum from '../../assets/rewards/tier-coin-platinum.png'
import coinDiamond from '../../assets/rewards/tier-coin-diamond.png'

const COINS = {
  bronze: coinBronze,
  silver: coinSilver,
  gold: coinGold,
  platinum: coinPlatinum,
  diamond: coinDiamond,
}

const SHADOWS = {
  soft: 'drop-shadow-[0px_2px_3px_rgba(0,0,0,0.16)]',
  tight: 'drop-shadow-[0px_1px_2px_rgba(0,0,0,0.25)]',
}

/** `shadow`: `true` / `'soft'` for the profile ladder, `'tight'` for the requirements ladder. */
export default function TierCoin({ tier = 'silver', size = 20, shadow = false, className = '', style }) {
  const shadowClass = shadow ? SHADOWS[shadow === true ? 'soft' : shadow] : ''

  return (
    <img
      alt=""
      src={COINS[tier] ?? COINS.silver}
      draggable={false}
      aria-hidden="true"
      className={`pointer-events-none shrink-0 object-contain ${shadowClass} ${className}`}
      style={{ width: size, height: size, ...style }}
    />
  )
}
