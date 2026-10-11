interface StartOrbProps {
    isOpen: boolean
}

export function StartOrb({ isOpen }: StartOrbProps) {
    return (
        <button type="button" onClick={() => !isOpen ? isOpen = true : isOpen = false}>
            <span>Bắt đầu</span>
        </button>
    );
}