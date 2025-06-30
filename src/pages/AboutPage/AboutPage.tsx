import React from "react";
import { motion, type Variants } from "framer-motion";
import {
  IconUsersGroup,
  IconRobot,
  IconDeviceMobile,
  IconAward,
  IconStar,
  IconBolt,
  IconWand,
  IconBuildingCommunity,

} from "@tabler/icons-react";
import './AboutPage.css'
import LevikHappy from './../../assets/LevikHappy.jpg'

const fadeInUp:Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.15, type: "spring", stiffness: 80 },
  }),
};

export default function AboutPage() {
  return (
    <section className="aboutpage dark">
      {/* HERO */}
      <motion.div
        className="aboutpage__hero"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
      >
        <motion.h1 className="aboutpage__title" variants={fadeInUp} custom={1}>
          Что такое LevelUp?
          <span className="aboutpage__highlight"> Учись, действуй, играй и вдохновляйся!</span>
        </motion.h1>
        <motion.div className="aboutpage__intro" variants={fadeInUp} custom={2}>
          <p>
            LevelUp — не просто трекер задач. Это пространство, где твой прогресс становится наглядным, а мотивация — постоянной поддержкой на пути к целям <b>с драйвом и азартом</b>.
          </p>
          <p>
            Мы создаём место, где привычки превращаются в увлекательное путешествие, а каждый день — в повод сказать: “Я молодец!”
          </p>
        </motion.div>
      </motion.div>
    <div className="aboutpage__mascot-wrapper" aria-hidden="true">
      <img src={LevikHappy} alt="" className="aboutpage__mascot" />
    </div>
    {/* VALUES */}
    <motion.section
      className="aboutpage__values"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      <motion.h2 variants={fadeInUp} custom={1}>
        Наши принципы
      </motion.h2>
      <motion.ul>
        {[
          {
            title: "Дружелюбие и поддержка",
            text: "Развиваться весело, когда рядом единомышленники, лайки, комментарии и челленджи!",
          },
          {
            title: "Визуализация прогресса",
            text: "Каждый маленький успех становится заметным: твои достижения, серия побед и особые отметки всегда на виду.",
          },
          {
            title: "Свобода и гибкость",
            text: "От учёбы до хобби и работы — создавай свои цели или используй готовые шаблоны.",
          },
          {
            title: "Честность и открытость",
            text: "Без рекламы и скрытых уловок — только чистый рост и удовольствие.",
          },
        ].map(({ title, text }, i) => (
          <motion.li key={i} variants={fadeInUp} custom={i + 2}>
            <b>{title}</b>
            <br />
            {text}
          </motion.li>
        ))}
      </motion.ul>
    </motion.section>


      {/* BENEFITS */}
      <motion.section
        className="aboutpage__benefits"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <motion.h2 variants={fadeInUp} custom={1}>
          Что найдёшь в LevelUp?
        </motion.h2>
        <div className="aboutpage__benefits-list">
          {[
            {
              icon: <IconDeviceMobile size={36} stroke={1.8} color="#12ef93" />,
              title: "Цели на виду",
              text: "Отслеживай прогресс, подбирай задачи и шагай к цели уверенно — ты главный герой своей истории!",
            },
            {
              icon: <IconAward size={36} stroke={1.8} color="#12ef93" />,
              title: "Витрина достижений",
              text: "Все твои награды и успехи всегда на виду — чтобы вдохновлять и радовать.",
            },
            {
              icon: <IconUsersGroup size={36} stroke={1.8} color="#12ef93" />,
              title: "Энергия сообщества",
              text: "Друзья, группы, общие цели и поддержка на каждом шаге твоего пути.",
            },
            {
              icon: <IconBolt size={36} stroke={1.8} color="#12ef93" />,
              title: "Умные шаблоны",
              text: "Выбирай готовые или создавай свои — для спорта, творчества, учёбы и любых задач.",
            },
          ].map(({ icon, title, text }, i) => (
            <motion.div
              key={i}
              className="aboutpage__benefit"
              variants={fadeInUp}
              custom={i + 2}
            >
              <div className="aboutpage__benefit-icon">{icon}</div>
              <b>{title}</b>
              <div>{text}</div>
            </motion.div>
          ))}
        </div>

      </motion.section>

      {/* HOW IT WORKS */}
      <motion.section
        className="aboutpage__howitworks"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <motion.h2 variants={fadeInUp} custom={1}>
          Как всё работает?
        </motion.h2>
        <ol>
          {[
            "Создай цель — с нуля или из шаблона. Например: “Прочитать 3 книги за месяц”, “30 дней зарядки”, “Прокачать английский”.",
            "Отмечай прогресс — даже маленькие победы считаются. Система считает процент, выдаёт ачивки и мотивирует быть постоянным.",
            "Накопи достижения и streak-и — твой прогресс всегда на виду в профиле и ленте.",
            "Делись успехами с друзьями и сообществом — вдохновляй и получай поддержку.",
            "Скоро: групповые цели, рейтинги, марафоны и ещё больше драйва!",
          ].map((text, i) => (
            <motion.li key={i} variants={fadeInUp} custom={i + 2}>
              <b>{i + 1}.</b> {text}
            </motion.li>
          ))}
        </ol>
      </motion.section>

      {/* QUOTE / INSPIRATION */}
      <motion.section
        className="aboutpage__inspiration"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.7, ease: "easeOut" }}
      >
        <blockquote>
          "Привычки меняются шаг за шагом. Сделай путь к целям игрой — и мечты рядом!"
        </blockquote>
        <cite>— Команда LevelUp</cite>
      </motion.section>

      {/* ROADMAP */}
      <motion.section
        className="aboutpage__roadmap aboutpage__section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <motion.h2 variants={fadeInUp} custom={1}>
          Что дальше?
        </motion.h2>
        <ul>
          {[
            { icon: <IconUsersGroup size={20} />, text: "Чаты, группы, общие цели и приглашения друзей" },
            { icon: <IconRobot size={20} />, text: "Умные подсказки и поддержка от AI, которые помогут оставаться на правильном пути" },
            // { icon: <IconDeviceMobile size={20} />, text: "Мобильное приложение для Android и iOS" },
            { icon: <IconStar size={20} />, text: "Награды и уникальные отметки за твои успехи — чтобы каждый шаг вдохновлял идти дальше" },
            { icon: <IconBuildingCommunity size={20} />, text: "Платформа на разных языках — чтобы вместе было ещё удобнее и интереснее" },
            { icon: <IconWand size={20} />, text: "Регулярные мотивационные события и специальные награды к важным датам и достижениям" },
            // { icon: <IconChartBar size={20} />, text: "Интеграция с фитнес‑браслетами и Health-сервисами" },
          ].map(({ icon, text }, i) => (
            <motion.li key={i} variants={fadeInUp} custom={i + 2}>
              <span className="aboutpage__roadmap-icon">{icon}</span> {text}
            </motion.li>
          ))}
        </ul>
        <motion.p
          className="aboutpage__roadmap-note"
          variants={fadeInUp}
          custom={10}
        >
          Хочешь больше? Пиши нам на <a href="mailto:support@motivate.dev">support@motivate.dev</a> — твои идеи важны!
        </motion.p>
      </motion.section>

      {/* WHY TRUST SECTION */}
      <motion.section
        className="aboutpage__trust aboutpage__section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <motion.h2 variants={fadeInUp} custom={1}>
          Почему нам можно доверять?
        </motion.h2>
        <ul>
          {[
            "Открытость — присоединяйтесь к разработке, предлагайте идеи. LevelUp строится вместе с пользователями!",
            "Честность — не продаём данные, уважаем конфиденциальность, без скрытых платежей.",
            "Реальные результаты — помогаем делать маленькие шаги к большим победам каждый день.",
            "Поддержка 24/7 — любые вопросы быстро решаем через support@motivate.dev, Telegram или Discord.",
          ].map((text, i) => (
            <motion.li key={i} variants={fadeInUp} custom={i + 2}>
              <b>{text.split("—")[0]}</b> —{text.split("—")[1]}
            </motion.li>
          ))}
        </ul>
      </motion.section>

      {/* TEAM */}
      <motion.section
        className="aboutpage__team aboutpage__section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <motion.h2 variants={fadeInUp} custom={1}>
          Команда и сообщество
        </motion.h2>
        <motion.p variants={fadeInUp} custom={2}>
          Мы — люди, вдохновлённые саморазвитием, объединились, чтобы сделать трекинг привычек и мотивацию простыми и интересными.
        </motion.p>
        <motion.ul variants={fadeInUp} custom={3}>
          <li><b>Product-lead:</b> создаёт удобный и вдохновляющий опыт приложения.</li>
          <li><b>Frontend team:</b> воплощает крутые фичи и дизайн для всех устройств.</li>
          <li><b>Backend/backend-as-a-service:</b> обеспечивает надежность, безопасность и хранение данных.</li>
          <li><b>Дизайнеры:</b> создают стиль, гайдлайны и милых маскотов.</li>
        </motion.ul>
        <motion.p variants={fadeInUp} custom={4}>
          Хочешь присоединиться? Пиши на <a href="mailto:support@motivate.dev">support@motivate.dev</a> или в соцсети.<br />
          <b>#grow_with_us</b>
        </motion.p>
      </motion.section>

      {/* CTA */}
      <motion.section
        className="aboutpage__cta aboutpage__section"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        <motion.h2 variants={fadeInUp} custom={1}>
          Хочешь связаться или стать частью коммьюнити?
        </motion.h2>
        <motion.p variants={fadeInUp} custom={2}>
          Есть вопросы или хочешь попробовать себя как эдвайзер, амбассадор, комьюнити-менеджер, волонтёр или тестировщик?
          <br />Пиши: <a href="mailto:support@motivate.dev">support@motivate.dev</a> или <a href="https://t.me/motivate_app" target="_blank" rel="noopener noreferrer">в Telegram</a>
        </motion.p>
        <motion.div variants={fadeInUp} custom={3}>
          <b>Instagram:</b> @motivate.dev | <b>Telegram:</b> @motivate_app | <b>Discord:</b> motivate_app
        </motion.div>
      </motion.section>
    </section>

  );
}
