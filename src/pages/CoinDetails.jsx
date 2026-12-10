import { useNavigate, useParams } from "react-router"
import { fetchCoinData, fetchChartData } from "../api/coinGecko"
import { useEffect, useState } from "react"
import { formatMarketCap, formatPrice, formatChange } from "../utils/formatter"
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Header } from "../components/Header";

export const CoinDetails = () => {
    const { id } = useParams()
    const navigate = useNavigate();
    const [coin, setCoin] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [chartData, setChartData] = useState([])

    useEffect(() => {
        let cancelled = false

        const load = async () => {
            setIsLoading(true)
            setCoin(null)
            try {
                const data = await fetchCoinData(id);
                if (!cancelled) setCoin(data);
            } catch (err) {
                console.error("Error fetching crypto: ", err);
            } finally {
                if (!cancelled) setIsLoading(false)
            }

            try {
                const data = await fetchChartData(id);
                if (cancelled) return
                setChartData(data.prices.map(([time, price]) => ({
                    time: new Date(time).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
                    price: Number(price.toFixed(price < 1 ? 6 : 2)),
                })))
            } catch (err) {
                console.error("Error fetching chart: ", err);
            }
        };

        load()
        return () => { cancelled = true }
    }, [id])

    if (isLoading) {
        return (
            <div className="app">
                <Header />
                <div className="loading" role="status">
                    <div className="spinner" />
                    <p>Loading coin…</p>
                </div>
            </div>
        )
    }

    if (!coin) {
        return (
            <div className="app">
                <Header />
                <div className="no-results" role="alert">
                    <p>We couldn't load this coin. It may not exist, or the API is rate-limiting requests.</p>
                    <button onClick={() => navigate("/")} className="back-button">
                        Back to all coins
                    </button>
                </div>
            </div>
        )
    }

    const md = coin.market_data
    const priceChange = md.price_change_percentage_24h ?? 0;
    const isPositive = priceChange >= 0;
    const tone = isPositive ? "positive" : "negative"
    const lineColor = isPositive ? "#6fe0b0" : "#ff8a7a"
    const range = md.high_24h.usd - md.low_24h.usd
    const rangePos = range > 0 ? ((md.current_price.usd - md.low_24h.usd) / range) * 100 : 50

    return (
        <div className="app">
            <Header />

            <main className="page coin-detail">
                <button onClick={() => navigate("/")} className="back-link">
                    ← All coins
                </button>

                <div className="coin-header">
                    <img src={coin.image.large} alt="" width={56} height={56} />
                    <div>
                        <h1>{coin.name}</h1>
                        <p className="symbol">{coin.symbol.toUpperCase()} · Rank {md.market_cap_rank ?? "–"}</p>
                    </div>
                </div>

                <section className="coin-price-section">
                    <div className="current-price">
                        <h2>{formatPrice(md.current_price.usd)}</h2>
                        <span className={`change-badge ${tone}`}>{formatChange(priceChange)} <span className="muted">24h</span></span>
                    </div>

                    <div className="day-range">
                        <div className="range-labels">
                            <span>Low {formatPrice(md.low_24h.usd)}</span>
                            <span>High {formatPrice(md.high_24h.usd)}</span>
                        </div>
                        <div className="range-track" role="img" aria-label="Current price within the 24 hour range">
                            <span className="range-dot" style={{ left: `${Math.min(100, Math.max(0, rangePos))}%` }} />
                        </div>
                    </div>
                </section>

                <section className="chart-section">
                    <h3>Last 7 days</h3>
                    {chartData.length === 0 ? (
                        <p className="muted">Chart data isn't available right now.</p>
                    ) : (
                        <ResponsiveContainer width="100%" height={340}>
                            <AreaChart data={chartData}>
                                <defs>
                                    <linearGradient id="fill" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor={lineColor} stopOpacity={0.28} />
                                        <stop offset="100%" stopColor={lineColor} stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid stroke="rgba(230,238,234,0.08)" vertical={false} />
                                <XAxis dataKey="time" stroke="#7f9490" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} minTickGap={40} />
                                <YAxis stroke="#7f9490" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} domain={["auto", "auto"]} width={64} />
                                <Tooltip
                                    formatter={(v) => [formatPrice(v), "Price"]}
                                    contentStyle={{ backgroundColor: "#0f1c1f", border: "1px solid #24383b", borderRadius: "8px", color: "#e6eeea" }}
                                />
                                <Area type="monotone" dataKey="price" stroke={lineColor} strokeWidth={2} fill="url(#fill)" dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                    )}
                </section>

                <dl className="stats-grid">
                    <div className="stat-card">
                        <dt className="stat-label">Market cap</dt>
                        <dd className="stat-value">{formatMarketCap(md.market_cap.usd)}</dd>
                    </div>
                    <div className="stat-card">
                        <dt className="stat-label">24h volume</dt>
                        <dd className="stat-value">{formatMarketCap(md.total_volume.usd)}</dd>
                    </div>
                    <div className="stat-card">
                        <dt className="stat-label">Circulating supply</dt>
                        <dd className="stat-value">{md.circulating_supply?.toLocaleString() ?? "N/A"}</dd>
                    </div>
                    <div className="stat-card">
                        <dt className="stat-label">Total supply</dt>
                        <dd className="stat-value">{md.total_supply?.toLocaleString() ?? "N/A"}</dd>
                    </div>
                </dl>
            </main>
        </div>
    )
}
