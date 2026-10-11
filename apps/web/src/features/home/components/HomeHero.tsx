import { StartOrb } from "./StartOrb";
import { BrandMark } from "./BrandMark";
import { HomeExploration } from "./HomeExploration";

export function HomeHero() {
    return (
        <section>
            <BrandMark />
            <StartOrb isOpen={false} />
            <HomeExploration />
        </section>
    );
}