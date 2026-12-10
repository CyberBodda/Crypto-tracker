const BASE_URL = "https://api.coingecko.com/api/v3";
const API_KEY = import.meta.env.VITE_COINGECKO_KEY;

const withKey = (url) =>
    API_KEY ? `${url}&x_cg_demo_api_key=${encodeURIComponent(API_KEY)}` : url;

const getJson = async (url, errorMessage) => {
    const response = await fetch(withKey(url));
    if (!response.ok) {
        throw new Error(`${errorMessage} (${response.status})`);
    }
    return response.json();
};

export const fetchCryptos = () =>
    getJson(
        `${BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false`,
        "Failed to fetch crypto list"
    );

export const fetchCoinData = (id) =>
    getJson(
        `${BASE_URL}/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false`,
        "Failed to fetch coin"
    );

export const fetchChartData = (id) =>
    getJson(
        `${BASE_URL}/coins/${id}/market_chart?vs_currency=usd&days=7`,
        "Failed to fetch chart data"
    );
