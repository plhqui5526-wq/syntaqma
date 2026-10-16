import { HomeExploration } from "../components/HomeExploration";
import { HomeHero } from "../components/HomeHero";
import { useState } from "react";

export function HomePage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    function handleToggleMenu() {
        setIsMenuOpen((currentIsOpen) => !currentIsOpen);
    }

    return (
    <main id="home-start">
        <HomeHero isMenuOpen={isMenuOpen} onToggleMenu={handleToggleMenu} />
        <HomeExploration />
    </main>
        
    );
}