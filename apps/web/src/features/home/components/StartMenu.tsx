import styles from "./StartMenu.module.css";
import { Link } from "react-router-dom";

interface StartMenuProps {
    isOpen: boolean;
}

export function StartMenu({isOpen}: StartMenuProps) {
    return (
        <div id="start-options" className={styles.menu} data-state={isOpen ? "open" : "closed"} aria-hidden={!isOpen} inert={!isOpen} >
            <h2 className={styles.visuallyHidden} >Chọn cách bắt đầu</h2>
            <Link to="/survey" className={styles.startOptionButtons} >
                <span className={styles.startOption} >Người mới</span>
            </Link>
            <Link to="/login" className={styles.startOptionButtons} >
                <span className={styles.startOption} >Đã có tài khoản</span>
            </Link>
        </div>
    );
}