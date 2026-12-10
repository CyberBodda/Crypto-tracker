import { useEffect, useMemo, useState } from "react";
import { fetchCryptos } from "../api/coinGecko"
import { CryptoCard } from "../components/CryptoCard";
import { Header } from "../components/Header";

const sorters = {
    market_cap_rank: (a, b) => a.market_cap_rank - b.market_cap_rank,
    name: (a, b) => a.name.localeCompare(b.name),
    price: (a, b) => a.current_price - b.current_price,
    price_desc: (a, b) => b.current_price - a.current_price,
    change: (a, b) => (b.price_change_percentage_24h ?? -Infinity) - (a.price_change_percentage_24h ?? -Infinity),
    market_cap: (a, b) => b.market_cap - a.market_cap,
};

export const Home = () => {
    const [cryptoList, setCryptoList] = useState([]);
    const [isLoading, setIsLoading] = useState(true)
    const [error, setError] = useState(null)
    const [viewMode, setViewMode] = useState("list")
    const [sortBy, setSortBy] = useState("market_cap_rank")
    const [searchQuery, setSearchQuery] = useState("")

    const [attempt, setAttempt] = useState(0)

    const retry = () => {
        setIsLoading(true)
        setError(null)
        setAttempt(n => n + 1)
    }

    useEffect(() => {
        let cancelled = false
        fetchCryptos()
            .then(data => { if (!cancelled) setCryptoList(data) })
            .catch(err => {
                console.error("Error fetching crypto", err)
                if (!cancelled) setError("Couldn't load prices. CoinGecko may be rate-limiting requests.")
            })
            .finally(() => { if (!cancelled) setIsLoading(false) })
        return () => { cancelled = true }
    }, [attempt]);

    const visible = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return cryptoList
            .filter(c => c.name.toLowerCase().includes(query) || c.symbol.toLowerCase().includes(query))
            .sort(sorters[sortBy] ?? sorters.market_cap_rank);
    }, [cryptoList, searchQuery, sortBy]);

    const up = cryptoList.filter(c => c.price_change_percentage_24h >= 0).length
    const total = cryptoList.length

    return (
        <div className="app">
            <Header>
                <input
                    type="search"
                    aria-label="Search coins"
                    placeholder="Search by name or symbol"
                    className="search-input"
                    onChange={(e) => setSearchQuery(e.target.value)}
                    value={searchQuery}
                />
            </Header>

            <main className="page">
                {total > 0 && (
                    <section className="pulse" aria-label="Market pulse">
                        <p className="pulse-text">
                            <strong>{up}</strong> of {total} coins are up in the last 24 hours
                        </p>
                        <div className="pulse-bar" role="img" aria-label={`${up} up, ${total - up} down`}>
                            <span style={{ width: `${(up / total) * 100}%` }} />
                        </div>
                    </section>
                )}

                <div className="controls">
                    <div className="filter-group">
                        <label htmlFor="sort">Sort by</label>
                        <select id="sort" className="select-group" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                            <option value="market_cap_rank">Rank</option>
                            <option value="name">Name</option>
                            <option value="price_desc">Price, high to low</option>
                            <option value="price">Price, low to high</option>
                            <option value="change">24h change, best first</option>
                            <option value="market_cap">Market cap</option>
                        </select>
                    </div>
                    <div className="view-toggle" role="group" aria-label="Layout">
                        <button aria-pressed={viewMode === "list"} onClick={() => setViewMode("list")}>Table</button>
                        <button aria-pressed={viewMode === "grid"} onClick={() => setViewMode("grid")}>Cards</button>
                    </div>
                </div>

                {isLoading ? (
                    <div className="loading" role="status">
                        <div className="spinner" />
                        <p>Loading prices…</p>
                    </div>
                ) : error ? (
                    <div className="no-results" role="alert">
                        <p>{error}</p>
                        <button className="back-button" onClick={retry}>Try again</button>
                    </div>
                ) : visible.length === 0 ? (
                    <div className="no-results">
                        <p>No coins match “{searchQuery}”.</p>
                        <button className="back-button" onClick={() => setSearchQuery("")}>Clear search</button>
                    </div>
                ) : (
                    <div className={`crypto-container ${viewMode}`}>
                        {viewMode === "list" && (
                            <div className="table-head" aria-hidden="true">
                                <span>#</span><span>Coin</span><span className="r">Price</span>
                                <span className="r">24h</span><span className="r mcap">Market cap</span><span className="r volume">Volume</span>
                            </div>
                        )}
                        {visible.map((crypto) => (
                            <CryptoCard crypto={crypto} key={crypto.id} />
                        ))}
                    </div>
                )}
            </main>

            <footer className="footer">
                <p>Data from CoinGecko. Prices are not financial advice.</p>
            </footer>
        </div>
    )
}
