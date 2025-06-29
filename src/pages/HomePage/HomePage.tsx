import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  IconDeviceGamepad,
  IconAward,
  IconUsers,
  IconBolt,
  IconNotes,
  IconChartArcs3,
  IconCampfire,
  IconTrophy,
  IconUsersGroup,
  IconRobot,
  IconDeviceMobile,
  IconWorld,
  IconRocket,
  IconQuestionMark,
} from "@tabler/icons-react";
import './HomePage.css'
import Levik2 from './../../assets/Levik2.jpg'
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: (custom: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: custom * 0.15, type: "spring", stiffness: 80 },
  }),
};
const HomePage: React.FC = () => {
  return (
    <div className="homepage dark">
      {/* HERO SECTION */}
      <section className="homepage__hero">
        <motion.div
          className="homepage__hero-content"
          initial="hidden"
          animate="visible"
          variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
        >
          <motion.h1
              className="homepage__title"
              variants={fadeInUp}
              custom={0}
              initial="hidden"
              animate="visible"
            >
            Твои цели. Твой прогресс.
            <br />
            Геймификация прогресса начинается здесь!
          </motion.h1>
          <motion.p className="homepage__subtitle" variants={fadeInUp}>
            LevelUp превращает любой путь развития в захватывающую игру.
            <br />
            Строй цели, коллекционируй ачивки, состязайся с друзьями — и всегда
            чувствуй&nbsp;«УРА!» от прогресса.
          </motion.p>
          <motion.div className="homepage__cta" variants={fadeInUp}>
            <Link className="cta-btn" to="/login">
              Начать бесплатно
            </Link>
            <Link className="cta-link" to="/about">
              Что это?
            </Link>
          </motion.div>
        </motion.div>
        <motion.img
          className="homepage__mascot"
          src={Levik2}
          alt="Levik2"
          loading="lazy"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.6, ease: "easeOut" }}
        />
      </section>

      {/* WHY CHOOSE SECTION */}
      <section className="homepage__features">
        <div className="homepage__features-container">
          <h2 className="homepage__features-title">Почему LevelUp?</h2>
          <div className="homepage__feature-list">
            <motion.div
              className="homepage__feature homepage__feature--blue"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { delay: 0.1 } },
              }}
            >
              <IconDeviceGamepad size={40} stroke={1.8} className="homepage__feature-icon" />
              <div className="homepage__feature-title">Геймифицировано</div>
              <div className="homepage__feature-text">
                Каждая цель — квест. Эффектные streak-и, ачивки и leaderboard.
              </div>
            </motion.div>
            <motion.div
              className="homepage__feature homepage__feature--yellow"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { delay: 0.3 } },
              }}
            >
              <IconAward size={40} stroke={1.8} className="homepage__feature-icon" />
              <div className="homepage__feature-title">Витрина достижений</div>
              <div className="homepage__feature-text">
                Собирай коллекцию достижений, получай вау-эффект от роста!
              </div>
            </motion.div>
            <motion.div
              className="homepage__feature homepage__feature--green"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { delay: 0.5 } },
              }}
            >
              <IconUsers size={40} stroke={1.8} className="homepage__feature-icon" />
              <div className="homepage__feature-title">Сообщество</div>
              <div className="homepage__feature-text">
                Мотивируй друзей, участвуй в группах и достигай цели.
              </div>
            </motion.div>
            <motion.div
              className="homepage__feature homepage__feature--orange"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={{
                hidden: { opacity: 0, y: 40 },
                visible: { opacity: 1, y: 0, transition: { delay: 0.7 } },
              }}
            >
              <IconBolt size={40} stroke={1.8} className="homepage__feature-icon" />
              <div className="homepage__feature-title">Быстрый старт</div>
              <div className="homepage__feature-text">
                Начни с шаблона или создай свою цель за 30 секунд.
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS SECTION */}
      <section className="homepage__howitworks">
        <h2>Как это работает?</h2>
        <div className="homepage__howitworks-steps">
          {[
            { icon: <IconNotes size={36} />, text: <>1. Выбери цель или шаблон<br /> легко и понятно.</> },
            { icon: <IconChartArcs3 size={36} />, text: <>2. Трекни прогресс — получи первую ачивку!<br />Отмечай даже маленькие шаги⎯они важны.</> },
            { icon: <IconCampfire size={36} />, text: <>3. Собери streak или выиграй челлендж<br />— streak за streak-ом</> },
            { icon: <IconTrophy size={36} />, text: <>4. Делись и вдохновляй друзей<br />Витрина достижений, лента активности, групповая энергия.</> },
          ].map(({ icon, text }, i) => (
            <motion.div
              key={i}
              className="homepage__howitworks-step"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.25, type: "spring", stiffness: 70 }}
            >
              <span className="homepage__howitworks-icon">{icon}</span>
              <p>{text}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ACHIEVEMENTS SHOWOFF SECTION */}
      <section className="homepage__achievements">
        <h2>Здесь рождаются победы!</h2>
        <motion.div
          className="homepage__achievements-wall"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
        >
          {[IconCampfire, IconTrophy, IconAward, IconUsersGroup, IconRocket].map((IconComp, i) => (
            <motion.span
              key={i}
              className="homepage__achievement-icon"
              title={["7 дней streak", "Первая цель!", "10 завершённых целей", "Друзья и группы", "Социальный лайфстайл"][i]}
              initial={{ scale: 0.7 }}
              animate={{ scale: 1 }}
              transition={{
                delay: 0.2 * i,
                repeat: Infinity,
                duration: 1.5,
                ease: "easeInOut",
              }}
              whileHover={{ scale: 1.3, rotate: 15 }}
            >
              <IconComp size={50} stroke={1.8} />
            </motion.span>
          ))}
        </motion.div>
        <p className="homepage__achievements-desc">
          Каждый успешный шаг — твоё новое достижение на витрине!
        </p>
      </section>

      {/* ROADMAP SECTION */}
      <section className="homepage__roadmap">
        <h2>Куда мы движемся дальше?</h2>
        <ul className="homepage__roadmap-list">
          {[
            { icon: <IconUsersGroup size={20} />, text: "Друзья, сравнения и лидерборды", date: "· скоро" },
            { icon: <IconTrophy size={20} />, text: "Групповые цели, совместные streak-и", date: "· план" },
            { icon: <IconRobot size={20} />, text: "AI-coach: умные советы для роста", date: "· 2025" },
            { icon: <IconDeviceMobile size={20} />, text: "Мобильное приложение на Android/iOS" },
            { icon: <IconWorld size={20} />, text: "Интернационализация · больше языков" },
          ].map(({ icon, text, date }, i) => (
            <li key={i}>
              <span className="homepage__roadmap-icon">{icon}</span> {text}{" "}
              {date && <span className="homepage__roadmap-date">{date}</span>}
            </li>
          ))}
        </ul>
        <p className="homepage__roadmap-desc">
          Твоя обратная связь прямо влияет на развитие!{" "}
          <Link to="/about">Подробнее о планах</Link>
        </p>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="homepage__cta-bottom">
        <h2>
          <IconRocket size={32} stroke={2} /> Начни свой путь уже сегодня
        </h2>
        <Link className="cta-btn cta-btn--accent" to="/login">
          Войти или зарегистрироваться
        </Link>
        <div className="homepage__subnote">
          Бесплатно. Без рекламы. Только ваш прогресс!
        </div>
      </section>
    </div>
  );
};


export default HomePage;