
const BASE_URL = "https://api.coingecko.com/api/v3";

export const fetchCryptos = async () => {
    const response = await fetch(`${BASE_URL}/coins/markets?vs_currency=usd&order=market_cap_desc&per_page=100&page=1&sparkline=false&x_cg_demo_api_key=CG-KRM9xgL4mGeeKGHn1J2vfpQm`
    );

    if (!response.ok) {
        throw new Error("failed to fetch crypto")
    }

    return response.json();
};

export const fetchCoinData = async (id) => {
    const response = await fetch(
        `${BASE_URL}/coins/${id}?localization=false&tickers=false&market_data=true&community_data=false&developer_data=false&sparkline=false&x_cg_demo_api_key=CG-KRM9xgL4mGeeKGHn1J2vfpQm`
    );

    if (!response.ok) {
        throw new Error(`Failed to fetch crypto: ${response.statusText}`);
    }

    return response.json();
};


export const fetchChartData = async (id) => {
    const response = await fetch(
        `${BASE_URL}/coins/${id}/market_chart?vs_currency=usd&days=7`
    );
    if (!response.ok) {
        throw new Error("Failed to fetch chart data");
    } 
    return response.json()
}