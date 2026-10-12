interface ExplorePromptProps {
    targetId: string
}

export function ExplorePrompt({ targetId }: ExplorePromptProps) {
    return (
        <div>
            <a href={`#${targetId}`}>Khám phá</a>
        </div>
    );
}