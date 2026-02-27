import React, { useState, useEffect } from 'react';
import styles from '../styles/CardModal.module.css';
import api from '../services/api';
import { formatTimeAgo } from '../utils/dateUtils';

export default function CardModal({ card, onClose, onRespond, currentUser }) {
    const [responseMessage, setResponseMessage] = useState('');
    const [sending, setSending] = useState(false);

    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    const handleRespond = async () => {
        if (!currentUser) {
            window.dispatchEvent(new CustomEvent('openAuthModal'));
            onClose();
            return;
        }

        if (!responseMessage.trim()) {
            alert('Напишите сообщение');
            return;
        }

        try {
            setSending(true);
            await onRespond(card.id, responseMessage);
            onClose();
        } catch (error) {
            alert('Ошибка при отправке отклика');
        } finally {
            setSending(false);
        }
    };

    // Закрываем только если клик был именно по оверлею, а не по его детям
    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    // Отдельный обработчик для контента - предотвращает всплытие
    const handleContentClick = (e) => {
        e.stopPropagation();
    };

    // Отдельный обработчик для кнопки закрытия
    const handleCloseClick = (e) => {
        e.stopPropagation();
        onClose();
    };

    return (
        <div className={styles.modalOverlay} onClick={handleOverlayClick}>
            <div className={styles.modalContent} onClick={handleContentClick}>
                <button
                    className={styles.closeButton}
                    onClick={handleCloseClick}
                    type="button"
                >
                    ✕
                </button>

                <div className={styles.header}>
                    <div className={styles.initials}>{card.initials}</div>
                    <div className={styles.headerInfo}>
                        <h2>{card.name}</h2>
                        <p className={styles.profession}>{card.profession}</p>
                    </div>
                </div>

                <div className={styles.description}>
                    <p>{card.description}</p>
                </div>

                <div className={styles.skillsSection}>
                    <h4>Навыки</h4>
                    <div className={styles.skillsGrid}>
                        <div className={styles.skillBlock}>
                            <h5>Предлагает:</h5>
                            <div className={styles.skillsList}>
                                {card.offers?.map((offer, i) => (
                                    <div key={i} className={styles.skillItem}>
                                        <span className={styles.skillDot}></span>
                                        {offer}
                                    </div>
                                ))}
                            </div>
                        </div>
                        <div className={styles.skillBlock}>
                            <h5>Ищет:</h5>
                            <div className={styles.skillsList}>
                                {card.asks?.map((ask, i) => (
                                    <div key={i} className={styles.skillItem}>
                                        <span className={styles.skillDot}></span>
                                        {ask}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {card.tags && card.tags.length > 0 && (
                    <div className={styles.tagsSection}>
                        <h4>Теги</h4>
                        <div className={styles.tagsContainer}>
                            {card.tags.map((tag, i) => (
                                <span key={i} className={styles.tag}>{tag}</span>
                            ))}
                        </div>
                    </div>
                )}

                {currentUser && card.user_id !== currentUser.id && (
                    <div className={styles.responseSection}>
                        <textarea
                            placeholder="Напишите сообщение владельцу карточки..."
                            value={responseMessage}
                            onChange={(e) => setResponseMessage(e.target.value)}
                            rows="3"
                            maxLength="500"
                        />
                        <div className={styles.responseFooter}>
                            <span className={styles.charCounter}>
                                {responseMessage.length}/500
                            </span>
                            <button
                                onClick={handleRespond}
                                disabled={sending || !responseMessage.trim()}
                                className={styles.respondButton}
                            >
                                {sending ? 'Отправка...' : 'Откликнуться'}
                            </button>
                        </div>
                    </div>
                )}

                {currentUser && card.user_id === currentUser.id && (
                    <p className={styles.note}>Это ваша карточка</p>
                )}

                <div className={styles.footer}>
                    <span className={styles.timeAgo}>
                        {formatTimeAgo(card.created_at) || card.time_ago || card.timeAgo}
                    </span>
                    <span className={styles.responses}>
                        {card.responses_count || card.responses || 0} отклик(ов)
                    </span>
                </div>
            </div>
        </div>
    );
}