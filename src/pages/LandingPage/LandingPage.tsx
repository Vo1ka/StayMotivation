import { IconChartBar, IconUsers, IconTrophy, IconFileText, IconTarget, IconAward, IconDeviceGamepad } from '@tabler/icons-react';
import  { motion } from 'framer-motion';
import './landingpage.css'
import { Link } from 'react-router-dom';

const LandingPage = () => {


    return(
      <main className="landing-main">

        {/* Hero section */}
        <section className="hero" aria-label="Главный экран">
          <div className="hero__container">
            <motion.div
              className="hero__content"
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h1 className="hero__title">
                Прокачивай свой прогресс. Делись успехами. Вдохновляй друзей
              </h1>
              <p className="hero__subtitle">
                <strong>LevelUp</strong> — современная платформа, где достижение целей и развитие становятся увлекательным процессом.<br />
                Отслеживай свой прогресс в учёбе, работе, спорте и хобби, делись успехами с друзьями.<br />
                Участвуй в групповых челленджах, собирай награды и следи за своим ростом наглядно — всё в одном стильном и удобном приложении.
              </p>
              <a href="#signup" className="hero__cta" aria-label="Попробовать бесплатно">Попробовать бесплатно</a>
            </motion.div>

            <motion.div
              className="hero__illustration"
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              aria-hidden="true"
            >
              <img
                src="https://assets-global.website-files.com/5f6b6c2d3c2b4e7d9c3f5e7d/609b8e8d0c4a2c7b8c3e6b3e_goal-illustration.svg"
                alt=""
                className="hero__img"
                loading="lazy"
              />
            </motion.div>
          </div>
        </section>

        {/* Features section */}
        <section className="features" id="features" aria-label="Возможности LevelUp">
          <div className="features__container">
            <h2 className="features__title">Возможности LevelUp</h2>
            <div className="features__list">
              {[
                { icon: <IconDeviceGamepad size={36} />, title: "Мотивация в каждом шаге", desc: "Преврати свои цели в увлекательное приключение: уровни, награды, миссии и челленджи для поддержки твоей мотивации.", mod: "motivation" },
                { icon: <IconChartBar size={36} />, title: "Визуальный прогресс", desc: "Трекеры, календарь активности, графики и прогресс-бары — всё, чтобы видеть свои успехи в учёбе, спорте или хобби.", mod: "progress" },
                { icon: <IconUsers size={36} />, title: "Сообщество", desc: "Делись успехами, объединяйся с друзьями, участвуй в командных челленджах и заряжайся энергией поддержки.", mod: "social" },
                { icon: <IconTrophy size={36} />, title: "Награды и достижения", desc: "Собирай коллекцию наград за регулярность, прогресс и успехи в челленджах, чтобы вдохновлять себя и других.", mod: "achievements" },
              ].map(({ icon, title, desc, mod }) => (
                <motion.article
                  key={title}
                  className={`features__item features__item--${mod}`}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                  role="listitem"
                >
                  <div className="features__icon">{icon}</div>
                  <div className="features__name">{title}</div>
                  <div className="features__desc">{desc}</div>
                </motion.article>
              ))}
            </div>
          </div>
        </section>

        {/* Showcase section */}
        <section className="showcase" aria-label="Пример интерфейса">
          <div className="showcase__container">
            <h2 className="showcase__title">Смотри, как это выглядит</h2>
            <div className="showcase__content">
              <article className="showcase__goal-card" aria-label="Пример цели">
                <div className="showcase__goal-title">Цель: Прочитать 300 страниц</div>
                <div className="showcase__progress-bar" role="progressbar" aria-valuemin={0} aria-valuemax={300} aria-valuenow={210}>
                  <div className="showcase__progress-bar-inner" style={{ width: '70%' }}></div>
                </div>
                <div className="showcase__progress-label">210/300 стр.</div>
                <div className="showcase__badges" aria-label="Значки достижений">
                  <span className="showcase__badge" aria-hidden="true">📚</span>
                  <span className="showcase__badge" aria-hidden="true">🔥</span>
                  <span className="showcase__badge" aria-hidden="true">🏅</span>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* How section */}
        <section className="how" id="how" aria-label="Как начать с LevelUp?">
          <div className="how__container">
            <h2 className="how__title">Как начать с LevelUp?</h2>
            <div className="how__steps" role="list">
              {[
                { icon: <IconFileText size={36} />, label: "Зарегистрируйся" },
                { icon: <IconTarget size={36} />, label: "Добавь свою первую цель" },
                { icon: <IconAward size={36} />, label: "Прокачивайся и собирай ачивки!" },
              ].map(({ icon, label }) => (
                <article key={label} className="how__step" role="listitem">
                  <div className="how__icon">{icon}</div>
                  <div className="how__label">{label}</div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Call to action section */}
        <section className="cta" aria-label="Призыв к действию">
          <div className="cta__container">
            <h2 className="cta__title">Готов прокачать свой прогресс?<br />Присоединяйся к LevelUp!</h2>
            <Link to={'./register'} className="cta__button" aria-label="Начать бесплатно">Начать бесплатно</Link>
          </div>
        </section>

      </main>
    )
}

export default LandingPage;