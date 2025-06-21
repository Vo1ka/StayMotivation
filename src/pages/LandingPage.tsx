import './landingpage.css'
import Header from '../components/Header/Header';
import Footer from '../components/Footer/Footer';
import { Link } from 'react-router-dom';

const LandingPage = () => {


    return(
        <>
    <Header />

  <main className="landing-main">
    <section className="hero">
      <div className="hero__container">
        <div className="hero__content">
          <h1 className="hero__title">Прокачивай свой прогресс. Делись успехами. Вдохновляй друзей</h1>
          <p className="hero__subtitle">
            <strong>LevelUp</strong> — это современная платформа, где достижение целей и развитие превращается в игру.<br />
            Трекни свой путь в образовании, работе, спорте, хобби и обменивайся успехами с друзьями.<br />
            Присоединяйся к групповым челленджам, зарабатывай ачивки и визуализируй личный рост — всё в одном простом и стильном приложении.
          </p>

          <a href="#signup" className="hero__cta">Попробовать бесплатно</a>
        </div>
        <div className="hero__illustration">
           Здесь может быть SVG или img с иллюстрацией
          <img src="https://assets-global.website-files.com/5f6b6c2d3c2b4e7d9c3f5e7d/609b8e8d0c4a2c7b8c3e6b3e_goal-illustration.svg" alt="Пример трекера прогресса" className="hero__img" />
        </div>
      </div>
    </section>

   <section className="features" id="features">
      <div className="features__container">
        <h2 className="features__title">Возможности LevelUp</h2>
        <div className="features__list">
          <div className="features__item features__item--gamification">
            <div className="features__icon">🎮</div>
            <div className="features__name">Геймификация</div>
            <div className="features__desc">Преобразуй развитие и привычки в игру: уровни, ачивки, миссии и челленджи для дополнительной мотивации.</div>
          </div>
          <div className="features__item features__item--progress">
            <div className="features__icon">📈</div>
            <div className="features__name">Визуальный прогресс</div>
            <div className="features__desc">Трекеры, календарь активности, наглядные графики и прогресс-бары для любого направления: учёба, спорт, хобби.</div>
          </div>
          <div className="features__item features__item--social">
            <div className="features__icon">👥</div>
            <div className="features__name">Сообщество</div>
            <div className="features__desc">Делись успехами, присоединяйся к группам, участвуй в командных челленджах и вдохновляй друзей.</div>
          </div>
          <div className="features__item features__item--achievements">
            <div className="features__icon">🏆</div>
            <div className="features__name">Ачивки и награды</div>
            <div className="features__desc">Собирай коллекцию наград за регулярность, достижения и победы в челленджах.</div>
          </div>
        </div>
      </div>
    </section>


    <section className="showcase">
      <div className="showcase__container">
        <h2 className="showcase__title">Смотри, как это выглядит</h2>
        <div className="showcase__content">
          <div className="showcase__progress">
            <div className="showcase__goal-card">
              <div className="showcase__goal-title">Цель: Прочитать 300 страниц</div>
              <div className="showcase__progress-bar">
                <div className="showcase__progress-bar-inner" style={{width: '70%'}}></div>
              </div>
              <div className="showcase__progress-label">210/300 стр.</div>
              <div className="showcase__badges">
                <span className="showcase__badge">📚</span>
                <span className="showcase__badge">🔥</span>
                <span className="showcase__badge">🏅</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

     <section className="how" id="how">
      <div className="how__container">
        <h2 className="how__title">Как начать с LevelUp?</h2>
        <div className="how__steps">
          <div className="how__step">
            <div className="how__icon">📝</div>
            <div className="how__label">Зарегистрируйся</div>
          </div>
          <div className="how__step">
            <div className="how__icon">🎯</div>
            <div className="how__label">Добавь свою первую цель</div>
          </div>
          <div className="how__step">
            <div className="how__icon">🏆</div>
            <div className="how__label">Прокачивайся и собирай ачивки!</div>
          </div>
        </div>
      </div>
    </section>

    <section className="cta">
      <div className="cta__container">
        <h2 className="cta__title">Готов прокачать свой прогресс?<br />Присоединяйся к LevelUp!</h2>
        <Link to={'./register'} className="cta__button">Начать бесплатно</Link>
      </div>
    </section>

  </main>

   <Footer />
        </>
    )
}

export default LandingPage;