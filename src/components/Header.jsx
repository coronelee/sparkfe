import React, { useState, useEffect } from 'react';
import styles from '../styles/Header.module.css';
import { IoExtensionPuzzleOutline, IoPersonOutline, IoMailOutline } from "react-icons/io5";
import api from '../services/api';
import ChatModal from './ChatModal';

export default function Header() {
    const [scrolled, setScrolled] = useState(false);
    const [user, setUser] = useState(null);
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [showChatsList, setShowChatsList] = useState(false);
    const [selectedChat, setSelectedChat] = useState(null);
    const [chats, setChats] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        initials: '',
        name: ''
    });

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > 20);
        window.addEventListener('scroll', onScroll);

        const token = localStorage.getItem('token');
        if (token) {
            loadUser();
            loadChats();
        }

        // Слушаем событие открытия чата
        const handleOpenChat = (event) => {
            setSelectedChat(event.detail);
        };
        window.addEventListener('openChat', handleOpenChat);

        // Слушаем событие открытия модалки авторизации
        const handleOpenAuthModal = () => {
            setShowAuthModal(true);
        };
        window.addEventListener('openAuthModal', handleOpenAuthModal);

        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('openChat', handleOpenChat);
            window.removeEventListener('openAuthModal', handleOpenAuthModal);
        };
    }, []);

    // Периодически проверяем новые сообщения
    useEffect(() => {
        if (user) {
            const interval = setInterval(loadUnreadCount, 10000);
            return () => clearInterval(interval);
        }
    }, [user]);

    const loadUser = async () => {
        try {
            const userData = await api.getProfile();
            setUser(userData);
            localStorage.setItem('user', JSON.stringify(userData));
        } catch (err) {
            console.error('Failed to load user:', err);
            api.removeToken();
        }
    };

    const loadChats = async () => {
        try {
            const chatsData = await api.getMyChats();
            setChats(chatsData);
        } catch (err) {
            console.error('Failed to load chats:', err);
        }
    };

    const loadUnreadCount = async () => {
        try {
            const { count } = await api.getUnreadCount();
            setUnreadCount(count);
        } catch (err) {
            console.error('Failed to load unread count:', err);
        }
    };

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleAuth = async (e) => {
        e.preventDefault();
        try {
            if (isLogin) {
                const data = await api.login(formData.email, formData.password);
                setUser(data.user);
                localStorage.setItem('user', JSON.stringify(data.user));
            } else {
                const data = await api.register(formData);
                setUser(data.user);
                localStorage.setItem('user', JSON.stringify(data.user));
            }
            setShowAuthModal(false);
            setFormData({ email: '', password: '', initials: '', name: '' });
            loadChats();
        } catch (err) {
            alert(err.message);
        }
    };

    const handleLogout = () => {
        api.removeToken();
        localStorage.removeItem('user');
        setUser(null);
        setChats([]);
        setUnreadCount(0);
    };

    const handleChatClick = (chat) => {
        setSelectedChat(chat);
        setShowChatsList(false);
        // Отмечаем сообщения как прочитанные
        api.markAsRead(chat.id);
        loadUnreadCount();
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return '';
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 60000) return 'только что';
        if (diff < 3600000) return `${Math.floor(diff / 60000)}м назад`;
        if (diff < 86400000) return `${Math.floor(diff / 3600000)}ч назад`;
        return date.toLocaleDateString();
    };

    return (
        <>
            <div className={`${styles.wrapper} ${scrolled ? styles.scrolled : ''}`}>
                <div className={styles.wrapper_container}>
                    <div className={styles.logo}>
                        <IoExtensionPuzzleOutline className={styles.logo_icon} />
                    </div>

                    <div className={styles.wrapper_actions}>
                        {user && (
                            <div
                                className={`${styles.icon_btn} ${styles.chatIcon}`}
                                onClick={() => {
                                    setShowChatsList(!showChatsList);
                                    loadChats();
                                }}
                            >
                                <IoMailOutline />
                                {unreadCount > 0 && (
                                    <span className={styles.unreadBadge}>
                                        {unreadCount > 9 ? '9+' : unreadCount}
                                    </span>
                                )}
                            </div>
                        )}

                        <div
                            className={styles.wrapper_account}
                            onClick={() => !user && setShowAuthModal(true)}
                        >
                            <div className={styles.avatar}>
                                {user ? user.initials : <IoPersonOutline />}
                            </div>
                            <span className={styles.account_label}>
                                {user ? user.name : 'Войти'}
                            </span>
                            {user && (
                                <button
                                    className={styles.logout_btn}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleLogout();
                                    }}
                                >
                                    Выйти
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Список чатов */}
                    {showChatsList && user && (
                        <div className={styles.chatsDropdown}>
                            <div className={styles.chatsHeader}>
                                <h3>Сообщения</h3>
                                <button onClick={() => setShowChatsList(false)}>✕</button>
                            </div>
                            <div className={styles.chatsList}>
                                {chats.length > 0 ? (
                                    chats.map(chat => (
                                        <div
                                            key={chat.id}
                                            className={styles.chatItem}
                                            onClick={() => handleChatClick(chat)}
                                        >
                                            <div className={styles.chatAvatar}>
                                                {chat.other_user_initials}
                                            </div>
                                            <div className={styles.chatInfo}>
                                                <div className={styles.chatName}>
                                                    {chat.other_user_name}
                                                    {chat.unread_count > 0 && (
                                                        <span className={styles.chatUnread}>
                                                            {chat.unread_count}
                                                        </span>
                                                    )}
                                                </div>
                                                <div className={styles.chatPreview}>
                                                    {chat.last_message || 'Нет сообщений'}
                                                </div>
                                                <div className={styles.chatTime}>
                                                    {formatTime(chat.last_message_time || chat.created_at)}
                                                </div>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className={styles.noChats}>
                                        Нет активных чатов
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* Модалка чата */}
            {selectedChat && (
                <ChatModal
                    chat={selectedChat}
                    onClose={() => {
                        setSelectedChat(null);
                        loadChats();
                        loadUnreadCount();
                    }}
                    currentUser={user}
                />
            )}

            {/* Модалка авторизации */}
            {showAuthModal && (
                <div className={styles.modal} onClick={() => setShowAuthModal(false)}>
                    <div className={styles.modal_content} onClick={e => e.stopPropagation()}>
                        <h2>{isLogin ? 'Вход' : 'Регистрация'}</h2>
                        <form onSubmit={handleAuth}>
                            {!isLogin && (
                                <>
                                    <input
                                        type="text"
                                        name="initials"
                                        placeholder="Инициалы (например: МР)"
                                        value={formData.initials}
                                        onChange={handleInputChange}
                                        required
                                        maxLength="10"
                                    />
                                    <input
                                        type="text"
                                        name="name"
                                        placeholder="Имя (например: Михаил Р.)"
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </>
                            )}
                            <input
                                type="email"
                                name="email"
                                placeholder="Email"
                                value={formData.email}
                                onChange={handleInputChange}
                                required
                            />
                            <input
                                type="password"
                                name="password"
                                placeholder="Пароль"
                                value={formData.password}
                                onChange={handleInputChange}
                                required
                                minLength="6"
                            />
                            <button type="submit">
                                {isLogin ? 'Войти' : 'Зарегистрироваться'}
                            </button>
                        </form>
                        <button
                            className={styles.switch_btn}
                            onClick={() => setIsLogin(!isLogin)}
                        >
                            {isLogin ? 'Нет аккаунта? Зарегистрируйтесь' : 'Уже есть аккаунт? Войдите'}
                        </button>
                        <button
                            className={styles.close_btn}
                            onClick={() => setShowAuthModal(false)}
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}