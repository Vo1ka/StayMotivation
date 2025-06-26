import "./HomePage.css";
import { Link } from "react-router-dom";
import mascot from './../../../public/mascot.jpg'
const HomePage = () => (
  <div className="homepage">
    
    {/* HERO SECTION */}
    <section className="homepage__hero">
      <div className="homepage__hero-content">
        <h1 className="homepage__title">
          Твои цели. Твой прогресс.<br />
          Геймификация жизни начинается здесь!
        </h1>
        <p className="homepage__subtitle">
          Motivate превращает любой путь развития в захватывающую игру.<br />
          Строй цели, коллекционируй ачивки, состязайся с друзьями — и всегда чувствуй&nbsp;«УРА!» от прогресса.
        </p>
        <div className="homepage__cta">
          <Link className="cta-btn" to="/login">Начать бесплатно</Link>
          <Link className="cta-link" to="/about">Что это?</Link>
        </div>
      </div>
      <img
        className="homepage__mascot"
        src={mascot}
        alt="Motivate mascot"
        loading="lazy"
      />
    </section>

    {/* WHY CHOOSE SECTION */}
    <section className="homepage__features">
        <div className="homepage__features-container">
            <h2 className="homepage__features-title">Почему Motivate?</h2>
            <div className="homepage__feature-list">
                <div className="homepage__feature homepage__feature--blue">
                    <div className="homepage__feature-emoji">🎮</div>
                    <div className="homepage__feature-title">Геймифицировано</div>
                    <div className="homepage__feature-text">Каждая цель — квест. Эффектные streak-и, ачивки и leaderboard.</div>
                </div>
                    <div className="homepage__feature homepage__feature--yellow">
                    <div className="homepage__feature-emoji">⭐</div>
                    <div className="homepage__feature-title">Витрина достижений</div>
                    <div className="homepage__feature-text">Собирай коллекцию достижений, получай вау-эффект от роста!</div>
                </div>
                    <div className="homepage__feature homepage__feature--green">
                    <div className="homepage__feature-emoji">🤝</div>
                    <div className="homepage__feature-title">Сообщество</div>
                    <div className="homepage__feature-text">Мотивируй друзей, участвуй в группах и достигай цели.</div>
                </div>
                    <div className="homepage__feature homepage__feature--orange">
                    <div className="homepage__feature-emoji">⚡</div>
                    <div className="homepage__feature-title">Быстрый старт</div>
                    <div className="homepage__feature-text">Начни с шаблона или создай свою цель за 30 секунд.</div>
                </div>
            </div>
        </div>
    </section>

    {/* HOW IT WORKS SECTION */}
    <section className="homepage__howitworks">
      <h2>Как это работает?</h2>
      <div className="homepage__howitworks-steps">
        <div className="homepage__howitworks-step">
          <span className="homepage__howitworks-icon">📝</span>
          <p>1. Выбери цель или шаблон<br /> легко и понятно.</p>
        </div>
        <div className="homepage__howitworks-step">
          <span className="homepage__howitworks-icon">📊</span>
          <p>2. Трекни прогресс — получи первую ачивку!<br />Отмечай даже маленькие шаги⎯они важны.</p>
        </div>
        <div className="homepage__howitworks-step">
          <span className="homepage__howitworks-icon">🔥</span>
          <p>3. Собери streak или выиграй челлендж<br />— streak за streak-ом</p>
        </div>
        <div className="homepage__howitworks-step">
          <span className="homepage__howitworks-icon">🏆</span>
          <p>4. Делись и вдохновляй друзей<br />Витрина достижений, лента активности, групповая энергия.</p>
        </div>
      </div>
    </section>

    {/* ACHIEVEMENTS SHOWOFF SECTION */}
    <section className="homepage__achievements">
      <h2>Здесь рождаются победы!</h2>
      <div className="homepage__achievements-wall">
        <span className="homepage__achievement-icon" title="7 дней streak">🔥</span>
        <span className="homepage__achievement-icon" title="Первая цель!">🏆</span>
        <span className="homepage__achievement-icon" title="10 завершённых целей">🥇</span>
        <span className="homepage__achievement-icon" title="Друзья и группы">🤗</span>
        <span className="homepage__achievement-icon" title="Социальный лайфстайл">🫶</span>
        {/* ...добавь ачивки или эмодзи проекта */}
      </div>
      <p className="homepage__achievements-desc">
        Каждый успешный шаг — твоё новое достижение на витрине!
      </p>
    </section>

    {/* ROADMAP SECTION */}
    <section className="homepage__roadmap">
      <h2>Куда мы движемся дальше?</h2>
      <ul className="homepage__roadmap-list">
        <li><span className="homepage__roadmap-icon">👥</span> Друзья, сравнения и лидерборды <span className="homepage__roadmap-date">· скоро</span></li>
        <li><span className="homepage__roadmap-icon">🎯</span> Групповые цели, совместные streak-и <span className="homepage__roadmap-date">· план</span></li>
        <li><span className="homepage__roadmap-icon">🤖</span> AI-coach: умные советы для роста <span className="homepage__roadmap-date">· 2025</span></li>
        <li><span className="homepage__roadmap-icon">📱</span> Мобильное приложение на Android/iOS</li>
        <li><span className="homepage__roadmap-icon">🌍</span> Интернационализация · больше языков</li>
      </ul>
      <p className="homepage__roadmap-desc">
        Твоя обратная связь прямо влияет на развитие! <Link to="/about">Подробнее о планах</Link>
      </p>
    </section>

    {/* FINAL CTA SECTION */}
    <section className="homepage__cta-bottom">
      <h2>
        <span role="img" aria-label="rocket">🚀</span>
        Начни свой путь уже сегодня
      </h2>
      <Link className="cta-btn cta-btn--accent" to="/login">Войти или зарегистрироваться</Link>
      <div className="homepage__subnote">Бесплатно. Без рекламы. Только ваш прогресс!</div>
    </section>
  </div>
);

export default HomePage;
