import { useState } from "react";
import {
    BrowserRouter as Router,
    Routes,
    Route,
    NavLink,
} from "react-router-dom";

import { RSAPage } from "./RSApage.tsx";
import { ECDHPage } from "./ECCpage.tsx"
//import doubleTrouble from "./doubleTrouble.tsx";

// ─── Pages ────────────────────────────────────────────────────────────────────

function Home() {
    return (
        <main style={styles.page}>
            <h1 style={styles.heading}>Home</h1>
            <p style={styles.body}>Welcome to the app. Edit this page in the <code>Home()</code> component inside App.tsx.</p>
        </main>
    );
}

function About() {
    return (
        <main style={styles.page}>
            <h1 style={styles.heading}>About</h1>
            <p style={styles.body}>Tell people what this app is about.</p>
        </main>
    );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────

const NAV_LINKS = [
    { to: "/",         label: "Home"     },
    { to: "/about",    label: "About"    },
    { to: "/RSA",      label: "RSA"},
    { to: "/ECDH",      label: "ECDH"},
    { to: "/doubleTrouble",      label: "DT"},
];

function TopNav() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <header style={styles.navbar}>
            <span style={styles.logo}>Max Clarke</span>

            {/* Desktop links */}
            <nav style={styles.navLinks} aria-label="Main navigation">
                {NAV_LINKS.map(({ to, label }) => (
                    <NavLink
                        key={to}
                        to={to}
                        end={to === "/"}
                        style={({ isActive }) => ({
                            ...styles.navLink,
                            ...(isActive ? styles.navLinkActive : {}),
                        })}
                    >
                        {label}
                    </NavLink>
                ))}
            </nav>

            {/* Mobile hamburger */}
            <button
                style={styles.hamburger}
                aria-label="Toggle menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((o) => !o)}
            >
                {[0, 1, 2].map((i) => (
                    <span key={i} style={styles.hamburgerBar} />
                ))}
            </button>

            {/* Mobile drawer */}
            {menuOpen && (
                <nav style={styles.drawer} aria-label="Mobile navigation">
                    {NAV_LINKS.map(({ to, label }) => (
                        <NavLink
                            key={to}
                            to={to}
                            end={to === "/"}
                            style={({ isActive }) => ({
                                ...styles.drawerLink,
                                ...(isActive ? styles.drawerLinkActive : {}),
                            })}
                            onClick={() => setMenuOpen(false)}
                        >
                            {label}
                        </NavLink>
                    ))}
                </nav>
            )}
        </header>
    );
}

// ─── App ──────────────────────────────────────────────────────────────────────

export default function App() {
    return (
        <Router>
            <div style={styles.root}>
                <TopNav />
                <Routes>
                    <Route path="/"         element={<Home />}     />
                    <Route path="/about"    element={<About />}    />
                    <Route path="/RSA" element={<RSAPage />} />
                    <Route path="/ECDH" element={<ECDHPage />} />
                    <Route path="/doubleTrouble" element={<doubleTrouble />} />
                </Routes>
            </div>
        </Router>
    );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles: Record<string, React.CSSProperties> = {
    root: {
        minHeight: "100vh",
        fontFamily: "system-ui, -apple-system, sans-serif",
        background: "#f9fafb",
        color: "#111827",
    },

    // Navbar
    navbar: {
        position: "sticky",
        top: 0,
        zIndex: 100,
        display: "flex",
        alignItems: "center",
        gap: "1.5rem",
        padding: "0 1.5rem",
        height: "56px",
        background: "#ffffff",
        borderBottom: "1px solid #e5e7eb",
        boxShadow: "0 1px 3px rgba(0,0,0,.06)",
    },
    logo: {
        fontSize: "1.1rem",
        fontWeight: 700,
        letterSpacing: "-0.02em",
        color: "#111827",
        marginRight: "auto",
    },
    navLinks: {
        display: "flex",
        gap: "0.25rem",
    },
    navLink: {
        padding: "0.4rem 0.75rem",
        borderRadius: "6px",
        fontSize: "0.9rem",
        fontWeight: 500,
        color: "#6b7280",
        textDecoration: "none",
        transition: "background 0.15s, color 0.15s",
    },
    navLinkActive: {
        background: "#eff6ff",
        color: "#2563eb",
    },

    // Hamburger
    hamburger: {
        display: "none", // shown via media query — wire up with a resize hook if needed
        flexDirection: "column",
        justifyContent: "center",
        gap: "5px",
        width: "36px",
        height: "36px",
        border: "none",
        background: "transparent",
        cursor: "pointer",
        padding: "6px",
        borderRadius: "6px",
    },
    hamburgerBar: {
        display: "block",
        height: "2px",
        background: "#374151",
        borderRadius: "2px",
        width: "100%",
    },

    // Mobile drawer
    drawer: {
        position: "absolute",
        top: "56px",
        left: 0,
        right: 0,
        background: "#ffffff",
        borderBottom: "1px solid #e5e7eb",
        padding: "0.5rem 1rem",
        display: "flex",
        flexDirection: "column",
        gap: "0.25rem",
    },
    drawerLink: {
        padding: "0.6rem 0.75rem",
        borderRadius: "6px",
        fontSize: "0.95rem",
        fontWeight: 500,
        color: "#374151",
        textDecoration: "none",
    },
    drawerLinkActive: {
        background: "#eff6ff",
        color: "#2563eb",
    },

    // Page content
    page: {
        maxWidth: "720px",
        margin: "3rem auto",
        padding: "0 1.5rem",
    },
    heading: {
        fontSize: "1.75rem",
        fontWeight: 700,
        marginBottom: "0.75rem",
        color: "#111827",
    },
    body: {
        fontSize: "1rem",
        lineHeight: 1.6,
        color: "#6b7280",
    },
};