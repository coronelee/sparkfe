import React from 'react';
import styles from '../styles/Footer.module.css';
import { IoExtensionPuzzleOutline } from 'react-icons/io5';
import { FaGithub, FaTwitter, FaTelegram, FaEnvelope } from 'react-icons/fa';

export default function Footer({ onNavLinkClick }) {
    return (
        <footer className={styles.footer}>
            <div className={styles.container}>
                <div className={styles.grid}>
                    {/* Колонка с логотипом */}
                    <div className={styles.column}>
                        <div className={styles.logo}>
                            <IoExtensionPuzzleOutline className={styles.logoIcon} />
                            <span className={styles.logoText}>SkillSwap</span>
                        </div>
                        <p className={styles.description}>
                            Платформа для равного обмена навыками. Найди того, кто нуждается в твоём опыте, и получи взамен то, что нужно тебе. Без денег, без посредников.
                        </p>
                    </div>

                    {/* Навигация */}
                    <div className={styles.column}>
                        <h4 className={styles.columnTitle}>Навигация</h4>
                        <ul className={styles.list}>
                            <li><button onClick={() => onNavLinkClick('main')} className={styles.link}>Главная</button></li>
                            <li><button onClick={() => onNavLinkClick('about')} className={styles.link}>О проекте</button></li>
                            <li><button onClick={() => onNavLinkClick('how-it-works')} className={styles.link}>Как это работает</button></li>
                            <li><button onClick={() => onNavLinkClick('faq')} className={styles.link}>FAQ</button></li>
                        </ul>
                    </div>

                    {/* Информация */}
                    <div className={styles.column}>
                        <h4 className={styles.columnTitle}>Информация</h4>
                        <ul className={styles.list}>
                            <li><button onClick={() => onNavLinkClick('terms')} className={styles.link}>Пользовательское соглашение</button></li>
                            <li><button onClick={() => onNavLinkClick('privacy')} className={styles.link}>Политика конфиденциальности</button></li>
                            <li><button onClick={() => onNavLinkClick('support')} className={styles.link}>Поддержка</button></li>
                        </ul>
                    </div>

                    {/* Контакты */}
                    {/* <div className={styles.column}>
                        <h4 className={styles.columnTitle}>Связь</h4>
                        <div className={styles.socials}>
                            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                                <FaGithub />
                            </a>
                            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                                <FaTwitter />
                            </a>
                            <a href="https://t.me" target="_blank" rel="noopener noreferrer" className={styles.socialLink}>
                                <FaTelegram />
                            </a>
                            <a href="mailto:support@skillswap.io" className={styles.socialLink}>
                                <FaEnvelope />
                            </a><p className={styles.contactText}>
                                Email: <a href="mailto:hello@skillswap.io" className={styles.contactLink}>hello@skillswap.io</a>
                            </p>
                        </div>

                    </div> */}
                </div>

                <div className={styles.bottom}>
                    <p>© {new Date().getFullYear()} SkillSwap. Все права защищены.</p>
                    <p>Сделано с ❤️ для сообщества</p>
                </div>
            </div>
        </footer>
    );
}