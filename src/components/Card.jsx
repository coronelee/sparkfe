import React from 'react';
import styles from '../styles/Card.module.css';

export default function Card({
    id,
    userId,
    initials,
    name,
    profession,
    description,
    offers = [],
    asks = [],
    timeAgo,
    responses,
    status,
    currentUser,
    onCardClick,
    onRespondClick,
    tags = []
}) {
    const handleRespondClick = (e) => {
        e.stopPropagation();
        e.preventDefault();
        if (onRespondClick) {
            onRespondClick(id);
        }
    };

    const handleCardClick = (e) => {
        // Не открывать модалку если кликнули по кнопке или её дочерним элементам
        if (e.target.closest('button')) return;
        if (onCardClick) onCardClick();
    };

    const canRespond = currentUser && currentUser.id !== userId;

    return (
        <div className={styles.card} onClick={handleCardClick}>
            <div className={styles.header}>
                <div className={styles.initials}>{initials}</div>
                <div className={styles.name}>{name}</div>
            </div>

            <div className={styles.profession}>{profession}</div>

            <div className={styles.description}>{description}</div>

            <div className={styles.exchange}>
                <div className={styles.offerColumn}>
                    <div className={styles.sectionTitle}>ПРЕДЛАГАЕТ</div>
                    <div className={styles.offersList}>
                        {offers.slice(0, 3).map((offer, index) => (
                            <div key={index} className={styles.offerItem}>
                                {offer}
                            </div>
                        ))}
                        {offers.length > 3 && (
                            <div className={styles.moreItems}>+{offers.length - 3}</div>
                        )}
                    </div>
                </div>

                <div className={styles.askColumn}>
                    <div className={styles.sectionTitle}>ПРОСИТ</div>
                    <div className={styles.askItems}>
                        {asks.slice(0, 2).map((ask, index) => (
                            <div key={index} className={styles.askItem}>
                                {ask}
                            </div>
                        ))}
                        {asks.length > 2 && (
                            <div className={styles.moreItems}>+{asks.length - 2}</div>
                        )}
                    </div>
                </div>
            </div>

            {tags.length > 0 && (
                <div className={styles.tags}>
                    {tags.slice(0, 3).map((tag, index) => (
                        <span key={index} className={styles.tag}>{tag}</span>
                    ))}
                    {tags.length > 3 && (
                        <span className={styles.tag}>+{tags.length - 3}</span>
                    )}
                </div>
            )}

            <div className={styles.footer}>
                <div className={styles.timeAgo}>{timeAgo}</div>
                {canRespond && (
                    <button
                        className={styles.respondButton}
                        onClick={handleRespondClick}
                    >
                        Откликнуться
                    </button>
                )}
                <div className={styles.responses}>{responses} откл.</div>
            </div>

            {!currentUser && (
                <div className={styles.loginPrompt} onClick={(e) => e.stopPropagation()}>
                    <span>Войдите чтобы откликнуться</span>
                </div>
            )}
        </div>
    );
}