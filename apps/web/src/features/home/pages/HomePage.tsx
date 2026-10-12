import { HomeExploration } from "../components/HomeExploration";
import { HomeHero } from "../components/HomeHero";

export function HomePage() {
    return (
    <main id="home-start">
        <HomeHero />
        <HomeExploration />
    </main>
        
    );
}