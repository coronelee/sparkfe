import React, { useState, useMemo, useEffect } from 'react';
import styles from '../styles/Content.module.css';
import Card from './Card';
import CardModal from './CardModal';
import CreateCardModal from './CreateCardModal';
import api from '../services/api';
import { formatTimeAgo } from '../utils/dateUtils';
export default function Content() {
    const [searchText, setSearchText] = useState('');
    const [selectedNeeds, setSelectedNeeds] = useState([]);
    const [selectedOffers, setSelectedOffers] = useState([]);
    const [cards, setCards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [selectedCard, setSelectedCard] = useState(null);
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [stats, setStats] = useState({
        total: 0,
        open: 0,
        users: 0
    });

    const arr1 = [
        { id: 'Дизайнера', title: 'Дизайнера' },
        { id: 'Разработчика', title: 'Разработчика' },
        { id: 'Копирайтера', title: 'Копирайтера' },
    ];

    const arr2 = [
        { id: 'Дизайн', title: 'Дизайном' },
        { id: 'Разработка', title: 'Разработкой' },
        { id: 'Копирайтинг', title: 'Копирайтингом' },
    ];

    // Загрузка пользователя при монтировании
    useEffect(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                setCurrentUser(JSON.parse(userStr));
            } catch (e) {
                console.error('Error parsing user:', e);
            }
        }
    }, []);

    // Загрузка карточек
    useEffect(() => {
        loadCards();
        loadStats();
    }, []);

    const loadCards = async () => {
        try {
            setLoading(true);
            const data = await api.getCards();
            setCards(data);
            setError(null);
        } catch (err) {
            setError('Не удалось загрузить карточки');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const loadStats = async () => {
        try {
            const data = await api.getCardsStats();
            setStats(data);
        } catch (err) {
            console.error('Error loading stats:', err);
        }
    };

    // Тогл выбора чипа
    const toggleChip = (id, list, setList) => {
        setList(prev =>
            prev.includes(id)
                ? prev.filter(x => x !== id)
                : [...prev, id]
        );
    };

    // Фильтрация через useMemo
    const filteredCards = useMemo(() => {
        return cards.filter(card => {
            const search = searchText.toLowerCase();
            const matchesSearch = search === '' || (
                card.name?.toLowerCase().includes(search) ||
                card.profession?.toLowerCase().includes(search) ||
                card.description?.toLowerCase().includes(search) ||
                card.offers?.some(o => o?.toLowerCase().includes(search)) ||
                card.asks?.some(a => a?.toLowerCase().includes(search))
            );

            const matchesNeed = selectedNeeds.length === 0 ||
                selectedNeeds.some(need => {
                    if (need === 'Дизайнера') return card.offer_category === 'Дизайн';
                    if (need === 'Разработчика') return card.offer_category === 'Разработка';
                    if (need === 'Копирайтера') return card.offer_category === 'Копирайтинг';
                    return false;
                });

            const matchesOffer = selectedOffers.length === 0 ||
                selectedOffers.some(offer => {
                    if (offer === 'Дизайн') return card.asks?.some(a =>
                        a?.toLowerCase().includes('дизайн') || a?.toLowerCase().includes('figma') || a?.toLowerCase().includes('оформлен')
                    );
                    if (offer === 'Разработка') return card.asks?.some(a =>
                        a?.toLowerCase().includes('react') || a?.toLowerCase().includes('vue') ||
                        a?.toLowerCase().includes('javascript') || a?.toLowerCase().includes('gtm') ||
                        a?.toLowerCase().includes('html') || a?.toLowerCase().includes('верстк')
                    );
                    if (offer === 'Копирайтинг') return card.asks?.some(a =>
                        a?.toLowerCase().includes('копир') || a?.toLowerCase().includes('тексты') ||
                        a?.toLowerCase().includes('seo') || a?.toLowerCase().includes('контент')
                    );
                    return false;
                });

            return matchesSearch && matchesNeed && matchesOffer;
        });
    }, [cards, searchText, selectedNeeds, selectedOffers]);

    const handleSearch = async () => {
        try {
            setLoading(true);
            const filters = {};
            if (searchText) filters.search = searchText;
            if (selectedNeeds.length) filters.need = selectedNeeds;
            if (selectedOffers.length) filters.category = selectedOffers;

            const data = await api.getCards(filters);
            setCards(data);
        } catch (err) {
            console.error('Search error:', err);
        } finally {
            setLoading(false);
        }
    };

    const resetFilters = () => {
        setSearchText('');
        setSelectedNeeds([]);
        setSelectedOffers([]);
        loadCards();
    };

    const handleCardClick = (card) => {
        setSelectedCard(card);
    };

    const handleRespond = async (cardId, message) => {
        if (!currentUser) {
            window.dispatchEvent(new CustomEvent('openAuthModal'));
            return;
        }

        try {
            await api.respondToCard(cardId, message);
            const chat = await api.getOrCreateChat(cardId);
            setSelectedCard(null); // закрываем модалку карточки
            window.dispatchEvent(new CustomEvent('openChat', { detail: chat }));
            loadCards();
        } catch (error) {
            console.error('Error responding:', error);
            alert('Ошибка при отправке отклика');
        }
    };

    const handleCreateSuccess = () => {
        loadCards();
        loadStats();
    };

    const handleRespondClick = async (cardId) => {
        if (!currentUser) {
            window.dispatchEvent(new CustomEvent('openAuthModal'));
            return;
        }

        try {
            const chat = await api.getOrCreateChat(cardId);
            setSelectedCard(null);
            window.dispatchEvent(new CustomEvent('closeCardModal'));
            window.dispatchEvent(new CustomEvent('openChat', { detail: chat }));
        } catch (error) {
            console.error('Error creating chat:', error);
            alert('Ошибка при создании чата. Попробуйте позже.');
        }
    };

    const hasActiveFilters = searchText || selectedNeeds.length > 0 || selectedOffers.length > 0;

    if (loading && cards.length === 0) {
        return (
            <div className={styles.loading_container}>
                <div className={styles.loading_spinner}></div>
                <p>Загрузка...</p>
            </div>
        );
    }

    return (
        <div className={styles.wrapper}>
            <svg className={styles.neonLine} viewBox="0 0 1650 400" preserveAspectRatio="none">
                <path className={styles.l3} d="M -50 180 C 200 80, 400 280, 650 160 S 950 60, 1200 200 S 1450 320, 1700 180" />
                <path className={styles.l2} d="M -50 230 C 200 130, 400 330, 650 210 S 950 110, 1200 250 S 1450 370, 1700 230" />
                <path className={styles.l1} d="M -50 280 C 200 180, 400 380, 650 260 S 950 160, 1200 300 S 1450 420, 1700 280" />
            </svg>

            <div className={styles.wrapper_welcome}>
                <div className={styles.welcome_text}>
                    <div className={styles.welcome_line}>
                        <div></div>
                        <h5 style={{ color: 'var(--gold-color)' }}>Создай свою команду</h5>
                    </div>
                    <h1>Дай скилл. Получи <span style={{ color: 'var(--gold-color)' }}>скилл.</span></h1>
                    <h5>Ты отдаёшь свой навык — получаешь чужой. Словно пазл, без денег, без посредников. Дизайнеры, разработчики, копирайтеры — здесь все равны.</h5>

                    {currentUser && (
                        <button
                            className={styles.create_card_main_btn}
                            onClick={() => setShowCreateModal(true)}
                        >
                            + Создать карточку
                        </button>
                    )}
                </div>

                <div className={styles.welcome_stat}>
                    <div className={styles.stat_wrapper}>
                        <div>
                            <h1>{stats.users || 333}</h1>
                            <span>Участников</span>
                        </div>
                        <div>
                            <h1>{stats.total || '1.2К'}</h1>
                            <span>Обменов</span>
                        </div>
                        <div>
                            <h1>{stats.open || '5К'}</h1>
                            <span>Часов вместе</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className={styles.wrapper_filter}>
                <div className={styles.filter_search}>
                    <input
                        type="text"
                        placeholder='Например "Дизайн..."'
                        value={searchText}
                        onChange={e => setSearchText(e.target.value)}
                        onKeyPress={e => e.key === 'Enter' && handleSearch()}
                    />
                    <button onClick={handleSearch}>Найти</button>
                </div>

                <div className={styles.filter_select}>
                    <p>Я ищу:</p>
                    {arr1.map(item => (
                        <div
                            key={item.id}
                            className={`${styles.chip} ${selectedNeeds.includes(item.id) ? styles.chip_active : ''}`}
                            onClick={() => toggleChip(item.id, selectedNeeds, setSelectedNeeds)}
                        >
                            <span>{item.title}</span>
                        </div>
                    ))}
                </div>

                <div className={styles.filter_select}>
                    <p>Я занимаюсь:</p>
                    {arr2.map(item => (
                        <div
                            key={item.id}
                            className={`${styles.chip} ${selectedOffers.includes(item.id) ? styles.chip_active : ''}`}
                            onClick={() => toggleChip(item.id, selectedOffers, setSelectedOffers)}
                        >
                            <span>{item.title}</span>
                        </div>
                    ))}
                </div>

                <div className={styles.filter_meta}>
                    <span className={styles.filter_count}>
                        Найдено: <b>{filteredCards.length}</b> из {cards.length}
                    </span>
                    {hasActiveFilters && (
                        <button className={styles.reset_btn} onClick={resetFilters}>
                            Сбросить фильтры ✕
                        </button>
                    )}
                </div>
            </div>

            <div className={styles.wrapper_cards}>
                {filteredCards.length > 0 ? (
                    filteredCards.map(item => (
                        <div
                            key={item.id}
                            className={styles.card_wrapper}
                        >
                            <Card
                                id={item.id}
                                userId={item.user_id}
                                initials={item.initials}
                                name={item.name}
                                profession={item.profession}
                                description={item.description}
                                offers={item.offers}
                                asks={item.asks}
                                timeAgo={item.time_ago || formatTimeAgo(item.created_at)}
                                responses={item.responses_count || item.responses || 0}
                                status={item.status}
                                currentUser={currentUser}
                                onCardClick={() => handleCardClick(item)}
                                onRespondClick={handleRespondClick}
                            />
                        </div>
                    ))
                ) : (
                    <div className={styles.empty}>
                        <span className={styles.empty_icon}>◎</span>
                        <p>Никого не нашли</p>
                        <span>Попробуй изменить фильтры</span>
                        {hasActiveFilters && (
                            <button onClick={resetFilters} className={styles.reset_empty_btn}>
                                Сбросить фильтры
                            </button>
                        )}
                    </div>
                )}
            </div>

            {selectedCard && (
                <CardModal
                    card={selectedCard}
                    onClose={() => setSelectedCard(null)}
                    onRespond={handleRespond}
                    currentUser={currentUser}
                />
            )}

            {showCreateModal && (
                <CreateCardModal
                    onClose={() => setShowCreateModal(false)}
                    onSuccess={handleCreateSuccess}
                />
            )}
        </div>
    );
}