import styles from "./StartMenu.module.css";

interface StartMenuProps {
    isOpen: boolean;
}

export function StartMenu({isOpen}: StartMenuProps) {
    return (
        <section id="start-options" className={styles.menu} data-state={isOpen ? "open" : "closed"} aria-hidden={!isOpen} inert={!isOpen} >
            <h2 className={styles.visuallyHidden} >Chọn cách bắt đầu</h2>
            <button className={styles.startOptionButtons} >
                <span className={styles.startOption} >Người mới</span>
            </button>
            <button className={styles.startOptionButtons} >
                <span className={styles.startOption} >Đã có tài khoản</span>
            </button>
        </section>
    );
}