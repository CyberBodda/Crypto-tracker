import { useEffect } from "react";
import { fetchCryptos } from "../api/coinGecko"
import { useState } from "react";
import { CryptoCard } from "../components/CryptoCard";
export const Home = () => {

    const [cryptoList, setCryptoList] = useState([]);
    const [filteredsList, setFilteredList] = useState([]);
    const [isLoading, setIsLoading] = useState(true)
    const [viewMode, setViewMode] = useState("grid")
    const [sortBy, setSortBy] = useState("market_cap_rank")
    const [searchQuery, setSearchQuery] = useState("")

    useEffect(() => {
        fetchCryotoData()
    }, []);

    useEffect(() => {
        filterAndSort();
    }, [sortBy, cryptoList, searchQuery]);

    const fetchCryotoData = async () => {
        try {
            const data = await fetchCryptos();
            setCryptoList(data);
        } catch (err) {
            console.error("Error fetching crypto", err)
        } finally {
            setIsLoading(false);
        }
    };

    const filterAndSort = () => {
        const query = searchQuery.toLowerCase();
        let filtered = cryptoList.filter(crypto =>
            crypto.name.toLowerCase().includes(query) ||
            crypto.symbol.toLowerCase().includes(query)

        );


        filtered.sort((a, b) => {
            switch (sortBy) {
                case "name":
                    return a.name.localeCompare(b.name);
                case "price":
                    return a.current_price - b.current_price;
                case "price_desc":
                    return b.current_price - a.current_price;
                case "change":
                    return a.price_change_percentage_24h - b.price_change_percentage_24h;
                case "market_cap":
                    return a.market_cap - b.market_cap;
                default:
                    return a.market_cap_rank - b.market_cap_rank
            }
        });

        setFilteredList(filtered);
    }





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
                    <div className="search-section">
                        <img src="/src/logo.gif" alt="a nodding bear" width={75} height={75} className="clown" />

                        <input
                            type="text"
                            placeholder="Search cryptos..."
                            className="search-input"
                            onChange={(e) => setSearchQuery(e.target.value)}
                            value={searchQuery}
                        />
                    </div>
                </div>
            </header>
            <div className="controls">
                <div className="filter-group">
                    <label>Sort by:</label>
                    <select className="select-group" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                        <option value="market_cap_rank">Rank</option>
                        <option value="name">Name</option>
                        <option value="price">Price (Low to High)</option>
                        <option value="price_desc">Price (High to Low)</option>
                        <option value="change">24h Change</option>
                        <option value="market_cap">Market Cap</option>
                    </select>
                </div>
                <div className="view-toggle">
                    <button className={viewMode === "grid" ? "active" : ""}
                        onClick={() => setViewMode("grid")}
                    >
                        Grid</button>
                    <button className={viewMode === "list" ? "active" : ""}
                        onClick={() => setViewMode("list")}
                    >
                        List</button>
                </div>
            </div>

            {isLoading ? (
                <div className="loading">
                    <div className="spinner" />
                    <p>Loading crypto data...</p>
                </div>
            ) : (
                <div className={`crypto-container ${viewMode}`}>
                    {filteredsList.map((crypto, key) => (
                        <CryptoCard crypto={crypto} key={key} />
                    ))}
                </div>
            )}

            <footer className="footer">
                <p>
                    Data provided by CoinGecko API * Updated every 30 seconds
                </p>
            </footer>
        </div>
    )
}