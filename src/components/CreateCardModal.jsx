import React, { useState } from 'react';
import styles from '../styles/CreateCardModal.module.css';
import api from '../services/api';

export default function CreateCardModal({ onClose, onSuccess }) {
    const [formData, setFormData] = useState({
        profession: '',
        description: '',
        offers: [''],
        asks: [''],
        offerCategory: 'Дизайн'
    });
    const [saving, setSaving] = useState(false);

    const handleInputChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleArrayChange = (index, value, field) => {
        const newArray = [...formData[field]];
        newArray[index] = value;
        setFormData({
            ...formData,
            [field]: newArray
        });
    };

    const addArrayItem = (field) => {
        setFormData({
            ...formData,
            [field]: [...formData[field], '']
        });
    };

    const removeArrayItem = (index, field) => {
        if (formData[field].length > 1) {
            const newArray = formData[field].filter((_, i) => i !== index);
            setFormData({
                ...formData,
                [field]: newArray
            });
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const offers = formData.offers.filter(o => o.trim() !== '');
        const asks = formData.asks.filter(a => a.trim() !== '');

        if (offers.length === 0 || asks.length === 0) {
            alert('Добавьте хотя бы один навык в каждое поле');
            return;
        }

        const userStr = localStorage.getItem('user');
        if (!userStr) {
            window.dispatchEvent(new CustomEvent('openAuthModal'));
            onClose();
            return;
        }

        try {
            setSaving(true);
            const user = JSON.parse(userStr);

            const cardData = {
                initials: user.initials,
                name: user.name,
                profession: formData.profession,
                description: formData.description,
                offers,
                asks,
                offerCategory: formData.offerCategory
            };

            await api.createCard(cardData);
            onSuccess();
            onClose();
        } catch (error) {
            alert('Ошибка при создании карточки');
        } finally {
            setSaving(false);
        }
    };

    return (
        <div className={styles.modal} onClick={onClose}>
            <div className={styles.modal_content} onClick={e => e.stopPropagation()}>
                <h2>Создать карточку</h2>

                <form onSubmit={handleSubmit}>
                    <div className={styles.field}>
                        <label>Профессия/Заголовок</label>
                        <input
                            type="text"
                            name="profession"
                            value={formData.profession}
                            onChange={handleInputChange}
                            placeholder="например: Frontend-разработчик"
                            required
                        />
                    </div>

                    <div className={styles.field}>
                        <label>Описание</label>
                        <textarea
                            name="description"
                            value={formData.description}
                            onChange={handleInputChange}
                            placeholder="Расскажите о себе и что ищете..."
                            rows="4"
                            required
                        />
                    </div>

                    <div className={styles.field}>
                        <label>Категория</label>
                        <select
                            name="offerCategory"
                            value={formData.offerCategory}
                            onChange={handleInputChange}
                        >
                            <option value="Дизайн">Дизайн</option>
                            <option value="Разработка">Разработка</option>
                            <option value="Копирайтинг">Копирайтинг</option>
                        </select>
                    </div>

                    <div className={styles.field}>
                        <label>Что предлагаете?</label>
                        {formData.offers.map((offer, index) => (
                            <div key={index} className={styles.array_input}>
                                <input
                                    type="text"
                                    value={offer}
                                    onChange={(e) => handleArrayChange(index, e.target.value, 'offers')}
                                    placeholder="например: React"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeArrayItem(index, 'offers')}
                                    className={styles.remove_btn}
                                    disabled={formData.offers.length === 1}
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() => addArrayItem('offers')}
                            className={styles.add_btn}
                        >
                            + Добавить навык
                        </button>
                    </div>

                    <div className={styles.field}>
                        <label>Что ищете?</label>
                        {formData.asks.map((ask, index) => (
                            <div key={index} className={styles.array_input}>
                                <input
                                    type="text"
                                    value={ask}
                                    onChange={(e) => handleArrayChange(index, e.target.value, 'asks')}
                                    placeholder="например: UI/UX дизайн"
                                />
                                <button
                                    type="button"
                                    onClick={() => removeArrayItem(index, 'asks')}
                                    className={styles.remove_btn}
                                    disabled={formData.asks.length === 1}
                                >
                                    ✕
                                </button>
                            </div>
                        ))}
                        <button
                            type="button"
                            onClick={() => addArrayItem('asks')}
                            className={styles.add_btn}
                        >
                            + Добавить навык
                        </button>
                    </div>

                    <div className={styles.actions}>
                        <button type="button" onClick={onClose} className={styles.cancel_btn}>
                            Отмена
                        </button>
                        <button type="submit" disabled={saving} className={styles.submit_btn}>
                            {saving ? 'Сохранение...' : 'Создать карточку'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}