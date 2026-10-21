import { HomeExploration } from "../components/HomeExploration";
import { HomeHero } from "../components/HomeHero";
import { useState, useEffect } from "react";

export function HomePage() {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    function handleToggleMenu() {
        setIsMenuOpen((currentIsOpen) => !currentIsOpen);
    }

    useEffect(() => {
        async function loadIntroduction() {
            const response = await fetch("/api/introduction");

            if(!response.ok) {
                throw new Error(`HTTP ${response.ok}: ${response.status}`);
            }

            const data = await response.json();

            console.log("Dữ liệu từ NestJS: ", data.message);
        }

        loadIntroduction().catch(console.error);
    }, []);

    return (
    <main id="home-start">
        <HomeHero isMenuOpen={isMenuOpen} onToggleMenu={handleToggleMenu} />
        <HomeExploration />
    </main>
        
    );
}