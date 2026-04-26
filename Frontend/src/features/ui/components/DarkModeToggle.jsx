import React from "react"
import { useTheme } from "../theme.context"
import "./dark-mode-toggle.scss"

const DarkModeToggle = () => {
    const { isDark, toggleTheme } = useTheme()

    return (
        <button
            type="button"
            aria-label="Toggle dark mode"
            className={`theme-switch ${isDark ? "is-dark" : "is-light"}`}
            onClick={toggleTheme}
        >
            <span className="atmosphere" />
            <span className="stars">
                {[ 1, 2, 3, 4, 5 ].map((star) => <i key={star} />)}
            </span>
            <span className="clouds">
                {[ 1, 2, 3 ].map((cloud) => <i key={cloud} />)}
            </span>
            <span className="thumb">
                <span className="icon">{isDark ? "☾" : "☀"}</span>
            </span>
        </button>
    )
}

export default DarkModeToggle
