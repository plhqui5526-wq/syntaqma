import styles from "./StartMenu.module.css";

interface StartMenuProps {
    isOpen: boolean;
}

export function StartMenu({isOpen}: StartMenuProps) {
    return (
        <section id="start-options" className={styles.menu} data-state={isOpen ? "open" : "closed"} aria-hidden={!isOpen} inert={!isOpen} >
            <h1 className={styles.visuallyHidden} aria-label="Hai lựa chọn" ></h1>
            <button className={styles.startOptionButtons} >
                <span className={styles.startOption} >Người mới</span>
            </button>
            <button className={styles.startOptionButtons} >
                <span className={styles.startOption} >Đã có tài khoản</span>
            </button>
        </section>
    );
}