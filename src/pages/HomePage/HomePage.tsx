import React from "react";
import { Link } from "react-router-dom";
import { motion, type Variants } from "framer-motion";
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

const fadeInUp: Variants = {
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
            Твои цели.
            <br /> Твой путь к вершинам.
            <br />
            Визуализируй прогресс — достигай большего.
          </motion.h1>
          <motion.p className="homepage__subtitle" variants={fadeInUp}>
            С LevelUp любое развитие — как захватывающая игра.
            <br />
            Ставь цели, собирай трофеи, соревнуйся с друзьями и получай удовольствие от каждого шага вперёд.
          </motion.p>
          <motion.div className="homepage__cta" variants={fadeInUp}>
            <Link className="cta-btn" to="/login">
              Начать бесплатно
            </Link>
            <Link className="cta-link" to="/about">
              Что это такое?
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
              <div className="homepage__feature-title">Игровой подход</div>
              <div className="homepage__feature-text">
                Каждая цель — это квест. Счётчики успеха, крутые ачивки и таблицы лидеров.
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
              <div className="homepage__feature-title">Коллекция достижений</div>
              <div className="homepage__feature-text">
                Собирай трофеи и наслаждайся видом своих побед.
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
              <div className="homepage__feature-title">Поддержка друзей</div>
              <div className="homepage__feature-text">
                Зарядись энергией сообщества: вместе веселее и легче идти к целям.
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
              <div className="homepage__feature-title">Молниеносный старт</div>
              <div className="homepage__feature-text">
                Выбери шаблон или создай цель за полминуты — и в путь!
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
            { icon: <IconNotes size={36} />, text: <>1. Выбери цель или шаблон<br /> просто и понятно.</> },
            { icon: <IconChartArcs3 size={36} />, text: <>2. Отмечай прогресс и сразу получай ачивки!<br />Каждый шаг — это победа.</> },
            { icon: <IconCampfire size={36} />, text: <>3. Собирай streak-и и выигрывай челленджи<br />— шаг за шагом к успеху.</> },
            { icon: <IconTrophy size={36} />, text: <>4. Делись достижениями с друзьями<br />и вдохновляй их на свои победы.</> },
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
        <h2>Победы, которыми хочется делиться!</h2>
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
              title={["7 дней подряд", "Первая цель!", "10 завершённых целей", "Друзья и команды", "Живи на полную"][i]}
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
          Каждый шаг — новый трофей в твоей личной коллекции достижений.
        </p>
      </section>

      {/* ROADMAP SECTION */}
      <section className="homepage__roadmap">
        <h2>Что готовим дальше?</h2>
        <ul className="homepage__roadmap-list">
          {[
            { icon: <IconUsersGroup size={20} />, text: "Друзья, рейтинги и соревновалки", date: "· скоро" },
            { icon: <IconTrophy size={20} />, text: "Общие цели и групповые streak-и", date: "· в разработке" },
            { icon: <IconRobot size={20} />, text: "AI-тренер с умными советами", date: "· 2025" },
            { icon: <IconDeviceMobile size={20} />, text: "Мобильное приложение для Android и iOS" },
            { icon: <IconWorld size={20} />, text: "Больше языков — больше друзей" },
          ].map(({ icon, text, date }, i) => (
            <li key={i}>
              <span className="homepage__roadmap-icon">{icon}</span> {text}{" "}
              {date && <span className="homepage__roadmap-date">{date}</span>}
            </li>
          ))}
        </ul>
        <p className="homepage__roadmap-desc">
          Твой фидбек — наш главный двигатель!{" "}
          <Link to="/about">Подробнее о наших планах</Link>
        </p>
      </section>

      {/* FINAL CTA SECTION */}
      <section className="homepage__cta-bottom">
        <h2>
          <IconRocket size={32} stroke={2} /> Начни прокачку прямо сейчас
        </h2>
        <Link className="cta-btn cta-btn--accent" to="/login">
          Войти или зарегистрироваться
        </Link>
        <div className="homepage__subnote">
          Бесплатно. Без рекламы. Только твой прогресс!
        </div>
      </section>
    </div>

  );
};


export default HomePage;