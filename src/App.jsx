import { BrowserRouter, Routes, Route } from "react-router"
import { CoinDetails } from "./pages/CoinDetails"
import { Home } from "./pages/Home"

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/coin/:id" element={<CoinDetails />} />
      </Routes>
    </BrowserRouter>
    
  )
}

export default App
