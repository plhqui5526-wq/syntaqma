interface ExploreSectionProps {
    marker: string;
    title: string;
    description: string;
}

export function ExploreSection({marker, title, description}: ExploreSectionProps) {
    return (
        <section>
            <div>
                <p>{marker}</p>
                <h2>{title}</h2>
                <p>{description}</p>
            </div>
        </section>
    );
}