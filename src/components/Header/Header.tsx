import { Link } from "react-router-dom"
import './Header.css'


const Header = () => {


    return(
    <header className="landing-header">
        <div className="landing-header__container">
        <div className="landing-header__logo">LevelUp</div>
        <nav className="landing-header__nav">
            <ul className="landing-header__menu">
            <li className="landing-header__menu-item"><a href="#features" className="landing-header__link">Возможности</a></li>
            <li className="landing-header__menu-item"><a href="#how" className="landing-header__link">Как это работает</a></li>
            <li className="landing-header__menu-item"><Link to={'/login'}className="landing-header__link">Войти</Link></li>
            <li className="landing-header__menu-item"><Link to={'/register'} className="landing-header__button landing-header__button--accent">Зарегистрироваться</Link></li>
            </ul>
        </nav>
        </div>
    </header>

    )
}

export default Header;