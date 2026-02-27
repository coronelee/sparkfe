import React, { useState, useEffect, useRef } from 'react';
import styles from '../styles/ChatModal.module.css';
import api from '../services/api';

export default function ChatModal({ chat, onClose, currentUser }) {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);
    const messagesContainerRef = useRef(null);
    const pollingRef = useRef(null);

    // Блокируем скролл body при открытии
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, []);

    const loadMessages = async () => {
        try {
            const data = await api.getChatMessages(chat.id);
            setMessages(data);
        } catch (error) {
            console.error('Error loading messages:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMessages();

        // Polling для новых сообщений (каждые 3 секунды)
        pollingRef.current = setInterval(loadMessages, 3000);

        return () => {
            if (pollingRef.current) {
                clearInterval(pollingRef.current);
            }
        };
    }, [chat.id]);

    // Скролл к последнему сообщению
    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    const sendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim() || sending) return;

        try {
            setSending(true);
            const message = await api.sendMessage(chat.id, newMessage);
            setMessages([...messages, message]);
            setNewMessage('');
        } catch (error) {
            alert('Ошибка при отправке сообщения');
        } finally {
            setSending(false);
        }
    };

    // Определяем собеседника
    const otherUser = chat.initiator_id === currentUser?.id
        ? {
            id: chat.recipient_id,
            name: chat.other_user_name,
            initials: chat.other_user_initials
        }
        : {
            id: chat.initiator_id,
            name: chat.other_user_name,
            initials: chat.other_user_initials
        };

    const formatMessageTime = (timestamp) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diff = now - date;

        if (diff < 60000) return 'только что';
        if (diff < 3600000) {
            const minutes = Math.floor(diff / 60000);
            return `${minutes}м назад`;
        }
        if (diff < 86400000) {
            const hours = Math.floor(diff / 3600000);
            return `${hours}ч назад`;
        }
        return date.toLocaleDateString();
    };

    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    return (
        <div className={styles.modalOverlay} onClick={handleOverlayClick} style={{ zIndex: 9999, backgroundColor: 'rgba(0,0,0,0.85)' }}>
            <div className={styles.modalContent}>
                {/* Шапка чата */}
                <div className={styles.header}>
                    <div className={styles.userInfo}>
                        <div className={styles.avatar}>
                            {otherUser?.initials}
                        </div>
                        <div className={styles.userDetails}>
                            <h3>{otherUser?.name}</h3>
                            <span className={styles.cardTitle}>
                                {chat.card_profession}
                            </span>
                        </div>
                    </div>
                    <button className={styles.closeButton} onClick={onClose}>
                        ✕
                    </button>
                </div>

                {/* Сообщения */}
                <div className={styles.messagesContainer} ref={messagesContainerRef}>
                    {loading ? (
                        <div className={styles.loading}>
                            <div className={styles.loadingSpinner}></div>
                            <span>Загрузка сообщений...</span>
                        </div>
                    ) : messages.length === 0 ? (
                        <div className={styles.emptyMessages}>
                            <span className={styles.emptyIcon}>💬</span>
                            <p>Нет сообщений</p>
                            <span>Напишите первое сообщение</span>
                        </div>
                    ) : (
                        <>
                            {messages.map((msg, index) => {
                                const isMyMessage = msg.sender_id === currentUser?.id;
                                const showAvatar = index === 0 ||
                                    messages[index - 1]?.sender_id !== msg.sender_id;

                                return (
                                    <div
                                        key={msg.id}
                                        className={`${styles.messageWrapper} ${isMyMessage ? styles.myMessageWrapper : styles.theirMessageWrapper
                                            }`}
                                    >
                                        {!isMyMessage && showAvatar && (
                                            <div className={styles.messageAvatar}>
                                                {otherUser?.initials}
                                            </div>
                                        )}
                                        <div
                                            className={`${styles.message} ${isMyMessage ? styles.myMessage : styles.theirMessage
                                                }`}
                                        >
                                            {!isMyMessage && !showAvatar && (
                                                <div className={styles.messageOffset}></div>
                                            )}
                                            <div className={styles.messageContent}>
                                                <div className={styles.messageText}>
                                                    {msg.text}
                                                </div>
                                                <div className={styles.messageTime}>
                                                    {formatMessageTime(msg.created_at)}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </>
                    )}
                </div>

                {/* Форма отправки сообщения */}
                <form onSubmit={sendMessage} className={styles.inputArea}>
                    <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        placeholder="Напишите сообщение..."
                        disabled={sending}
                        maxLength="500"
                    />
                    <button
                        type="submit"
                        disabled={!newMessage.trim() || sending}
                        className={styles.sendButton}
                    >
                        {sending ? '...' : 'Отправить'}
                    </button>
                </form>
            </div>
        </div>
    );
}