import './Footer.css'

const Footer = () => {



    return(
    <footer className="landing-footer">
        <div className="landing-footer__container">
        <div className="landing-footer__logo">LevelUp</div>
        <nav className="landing-footer__nav">
            <ul className="landing-footer__menu">
            <li className="landing-footer__menu-item"><a href="#features" className="landing-footer__link">Возможности</a></li>
            <li className="landing-footer__menu-item"><a href="#how" className="landing-footer__link">Как это работает</a></li>
            <li className="landing-footer__menu-item"><a href="mailto:support@progressplay.com" className="landing-footer__link">Контакты</a></li>
            </ul>
        </nav>
        <div className="landing-footer__social">
            <a href="#" className="landing-footer__social-link" aria-label="Telegram">TG</a>
            <a href="#" className="landing-footer__social-link" aria-label="VK">VK</a>
        </div>
        <div className="landing-footer__copyright">
            © 2025 ProgressPlay. Все права защищены.
        </div>
        </div>
    </footer>
    )
}

export default Footer;