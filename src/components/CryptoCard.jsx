import { Link } from "react-router"
import { formatPrice, formatMarketCap, formatChange } from "../utils/formatter"

export const CryptoCard = ({ crypto }) => {
    const change = crypto.price_change_percentage_24h
    const tone = change == null ? "" : change >= 0 ? "positive" : "negative"

    return (
        <Link to={`/coin/${crypto.id}`} className="crypto-card">
            <span className="cell rank">{crypto.market_cap_rank}</span>
            <span className="cell coin">
                <img src={crypto.image} alt="" width={36} height={36} loading="lazy" />
                <span className="coin-name">
                    <strong>{crypto.name}</strong>
                    <span className="symbol">{crypto.symbol.toUpperCase()}</span>
                </span>
            </span>
            <span className="cell price">{formatPrice(crypto.current_price)}</span>
            <span className={`cell change ${tone}`}>{formatChange(change)}</span>
            <span className="cell mcap" data-label="Market cap">{formatMarketCap(crypto.market_cap)}</span>
            <span className="cell volume" data-label="Volume">{formatMarketCap(crypto.total_volume)}</span>
        </Link>
    )
}
