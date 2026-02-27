import React, { useEffect } from 'react';
import styles from '../styles/PageModal.module.css';

export default function PageModal({ title, content, onClose }) {
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={handleOverlayClick}>
            <div className={styles.modalContent}>
                <button className={styles.closeButton} onClick={onClose}>✕</button>
                <h2 className={styles.title}>{title}</h2>
                <div className={styles.body}>
                    {content}
                </div>
            </div>
        </div>
    );
}