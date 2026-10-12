import { StartOrb } from "./StartOrb";
import { BrandMark } from "./BrandMark";
import { ExplorePrompt } from "./ExplorePrompt";

export function HomeHero() {
    return (
        <section>
            <BrandMark />
            <h1>Syntaqma</h1>
            <StartOrb />
            <ExplorePrompt targetId="explore"/>
        </section>
    );
}