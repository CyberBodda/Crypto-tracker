import { Link } from "react-router"

export const Header = ({ children }) => (
    <header className="header">
        <div className="header-content">
            <Link to="/" className="wordmark">
                <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
                    <circle cx="14" cy="14" r="13" fill="none" stroke="currentColor" strokeWidth="2" />
                    <path d="M7 18l5-5 3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                Crypto Tracker
            </Link>
            {children}
        </div>
    </header>
)
