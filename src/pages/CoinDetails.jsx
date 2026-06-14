import { useNavigate, useParams } from "react-router"
import { fetchCoinData, fetchChartData } from "../api/coinGecko"
import { use, useEffect, useState } from "react"
import { formatMarketCap, formatPrice } from "../utils/formatter"
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';


export const CoinDetails = () => {
    const { id } = useParams()
    const navigate = useNavigate();
    const [coin, setCoin] = useState(null)
    const [isLoading, setIsLoading] = useState(true)
    const [chartData, setChartData] = useState([])


    useEffect(() => {
        loadCoinData();
        loadChartData();
    }, [id])

    const loadCoinData = async () => {
        try {
            const data = await fetchCoinData(id);
            setCoin(data);
        } catch (err) {
            console.error("Error fetching crypto: ", err);
        } finally {
            setIsLoading(false)
        }
    };

    const loadChartData = async () => {
        try {
            const data = await fetchChartData(id);

            const formattedData = data.prices.map((price) => ({
                time: new Date(
                    price[0]).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric"
                    }),
                price: price[1].toFixed(2)
            }));

            setChartData(formattedData)
        } catch (err) {
            console.error("Error fetching crypto: ", err);
        } finally {
            setIsLoading(false)
        }
    };

    if (isLoading) {
        return (
            <div className="app">
                <div className="no-results">
                    <p>Coin Not Found</p>
                    <button onClick={() => navigate("/")} className="back-button">
                        Back to List
                    </button>
                </div>
            </div>
        )
    }

    if (!coin) {
        return (
            <div className="app">
                <div className="no-results">
                    <p>Coin Not Found</p>
                    <button onClick={() => navigate("/")} className="back-button">
                        ← Back to List
                    </button>
                </div>
            </div>
        )
    }

    const priceChange = coin.market_data.price_change_percentage_24h || 0;
    const isPositive = priceChange >= 0;
    return (
        <div className="app">
            <header className="header">

                <div className="header-content">

                    <div className="logo-section">
                        <img src="/src/logo.gif" alt="a nodding bear" width={75} height={75} className="bear" />
                        <div>
                            <h1>Crypto Tracker</h1>
                            <p>Real-time cryptocurrency prices and market updates</p>
                        </div>
                    </div>

                    <button onClick={() => navigate("/")} className="back-button">
                        ← Back to List
                    </button>
                </div>
            </header>

            <div className="coin-detail">
                <div className="coin-header">
                    <div className="coin-title">
                        <img src={coin.image.large} alt={coin.name} />
                        <div>
                            <h1>{coin.name}</h1>
                            <p className="symbol">{coin.symbol.toUpperCase()}</p>
                        </div>
                    </div>
                    <span className="rank">Rank #{coin.market_data.market_cap_rank}</span>
                </div>
                <div className="coin-price-section">
                    <div className="current-price">
                        <h2>
                            {formatPrice(coin.market_data.current_price.usd)}
                        </h2>
                        <span className={`change-badge ${isPositive ? "positive" : "negative"}`}
                        >
                            {
                                isPositive ? "↑ " : "↓ "
                            }
                            {Math.abs(priceChange).toFixed(2)}%
                        </span>
                    </div>

                    <div className="price-ranges">
                        <div className="price-range">
                            <span className="range-label">24h High</span>
                            <span className="range-value">{formatPrice(coin.market_data.high_24h.usd)}</span>
                        </div>
                        <div className="price-range">
                            <span className="range-label">24h Low</span>
                            <span className="range-value">{formatPrice(coin.market_data.low_24h.usd)}</span>
                        </div>
                    </div>
                </div>
                <div className="chart-section">
                    <h3>Price Chart (7days)</h3>
                    <ResponsiveContainer width="100%" height={400}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255, 255, 255, 0.1)"
                            />

                            <XAxis
                                style={{ fontSize: "12px" }}
                                stroke="#9ca3af"
                                dataKey="time"
                            />

                            <YAxis
                                stroke="9ca3af"
                                style={{ fontSize: "12px" }}
                                domain={["auto", "auto"]}
                            />

                            <Tooltip contentStyle={{
                                backgroundColor: "rgba(20, 20, 40, 0.95)",
                                border: "1px solid rgba(255, 255, 255, 0.1",
                                borderRadius: "8px",
                                color: "#e0e0e0"
                            }} />

                            <Line
                                type="monotone"
                                stroke="#ADD8E6"
                                strokeWidth={2}
                                dot={false}
                                dataKey="price" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="stats-grid">
                    <div className="stat-card">
                        <span className="stat-label">Market Cap</span>
                        <span className="stat-value">
                            ${formatMarketCap(coin.market_data.market_cap.usd)}
                        </span>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Volume</span>
                        <span className="stat-value">
                            ${formatMarketCap(coin.market_data.total_volume.usd)}
                        </span>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Circulating Supply</span>
                        <span className="stat-value">
                            {coin.market_data.circulating_supply?.toLocaleString() || "N/A"}
                        </span>
                    </div>

                    <div className="stat-card">
                        <span className="stat-label">Total Supply</span>
                        <span className="stat-value">
                            {coin.market_data.total_supply?.toLocaleString() || "N/A"}
                        </span>
                    </div>
                </div>
            </div>



        </div>
    )
}