import React from "react";
import { motion } from "framer-motion";
import {
  IconUsersGroup,
  IconRobot,
  IconDeviceMobile,
  IconAward,
  IconStar,
  IconBolt,
  IconChartBar,
  IconWand,
  IconShieldCheck,
  IconHeadset,
  IconUserCheck,
  IconBuildingCommunity,
  IconMail,
  IconBrandTelegram,
  IconBrandDiscord,
  IconBrandInstagram,
} from "@tabler/icons-react";
import './AboutPage.css'

const fadeInUp = {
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
          О платформе LevelUp:
          <span className="aboutpage__highlight"> Учись. Действуй. Играй. Вдохновляйся!</span>
        </motion.h1>
        <motion.div className="aboutpage__intro" variants={fadeInUp} custom={2}>
          <p>
            LevelUp — это не просто очередной трекер задач. Это геймифицированная экосистема для всех, кто хочет прокачать жизнь, окружить себя сообществом поддержки, и делать каждый шаг к целям{" "}
            <b>с восторгом и азартом</b>.
          </p>
          <p>
            Мы создаём место, где привычки становятся играми, прогресс — коллекцией достижений, а каждый день наполнен ощущением “я молодец!”.
          </p>
        </motion.div>
      </motion.div>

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
              text: "Мы верим, что развитие не должно быть одиноким и скучным. Всё веселее — в компании, с лайками, комментариями, призами и челленджами!",
            },
            {
              title: "Геймификация каждого действия",
              text: "Помогаем фиксировать и маленькие успехи. В LevelUp каждый шаг — это ачивка, streak или бейдж, а не “просто отметка”.",
            },
            {
              title: "Универсальность и свобода",
              text: "В нашем сервисе можно вести что угодно: от учёбы и спорта до хобби и работы. Создавай гибкие цели и треки — или используй шаблоны.",
            },
            {
              title: "Открытость и честность",
              text: "Не навязываем рекламу. Не торгуем вниманием. Всё делаем для роста и удовольствия.",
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
          Что ты найдёшь в LevelUp?
        </motion.h2>
        <div className="aboutpage__benefits-list">
          {[
            {
              icon: <IconDeviceMobile size={36} stroke={1.8} color="#12ef93" />,
              title: "Геймификация целей",
              text: "Streak-и, ачивки, уровни, челленджи. Ты — свой главный герой!",
            },
            {
              icon: <IconAward size={36} stroke={1.8} color="#12ef93" />,
              title: "Витрина достижений",
              text: "Награды за постоянство и прогресс. Все успехи в одном месте.",
            },
            {
              icon: <IconUsersGroup size={36} stroke={1.8} color="#12ef93" />,
              title: "Социальная энергия",
              text: "Друзья, группы, совместные цели, комментарии и поддержка.",
            },
            {
              icon: <IconBolt size={36} stroke={1.8} color="#12ef93" />,
              title: "Умные шаблоны",
              text: "Выбирай готовое или создай своё — спорт, развитие, творчество, учеба, профессиональные задачи и многое другое.",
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
          Как устроена платформа?
        </motion.h2>
        <ol>
          {[
            "Создаёшь цель: с нуля или по шаблону. Например, “Дочитать 3 книги за месяц”, “30 дней делать зарядку”, “Прокачать разговорный английский”.",
            "Вносишь прогресс, отмечаешь даже мини-достижения — система автоматически считает процент, выдаёт ачивки, советует быть регулярным.",
            "Собираешь достижения, streak-и, бейджи — твой прогресс не затеряется, всегда виден в профиле и ленте.",
            "Делишься успехами — в ленте друзей, группе или всей платформе. Другие могут поддержать, предложить челлендж, пригласить в команду.",
            "Уже скоро: Групповые цели, лидерборды, рейтинги, совместные марафоны!",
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
          "Привычки формируются шаг за шагом. Сделай путь к целям игрой — и мечты станут достижимы!”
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
          Дорожная карта развития
        </motion.h2>
        <ul>
          {[
            { icon: <IconUsersGroup size={20} />, text: "Социальная платформа: чат, группы, групповые цели, приглашения друзей" },
            { icon: <IconRobot size={20} />, text: "AI-коучинг: умные рекомендации по типу целей и персональный фидбек" },
            { icon: <IconDeviceMobile size={20} />, text: "Мобильное приложение: Android/iOS для трекинга на ходу" },
            { icon: <IconStar size={20} />, text: "Геймификация опыта: уникальные бейджи, уровни профиля, дополнительные челленджи" },
            { icon: <IconBuildingCommunity size={20} />, text: "Интернационализация: поддержка платформы на разных языках" },
            { icon: <IconWand size={20} />, text: "Мотивационные кампании и ачивки по событиям" },
            { icon: <IconChartBar size={20} />, text: "Интеграция с устройствами (шагомеры, фитнес‑браслеты), Google/Apple Health" },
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
          Желаете больше? — Пишите свои идеи на <a href="mailto:support@motivate.dev">support@motivate.dev</a>
          <br />
          Ваш фидбек меняет продукт!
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
          Почему нам доверяют?
        </motion.h2>
        <ul>
          {[
            "Открытая команда — присоединяйтесь к разработке, предлагайте фичи. Мы строим LevelUp вместе с пользователями!",
            "Прозрачная политика — не продаём данные, соблюдаем privacy, нет скрытой монетизации.",
            "Реальные успехи — LevelUp помогает людям делать маленькие шаги и большие победы каждый день.",
            "Поддержка 24/7 — любые вопросы решаются быстро (support@motivate.dev или через Telegram/Discord).",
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
          Наша команда и сообщество
        </motion.h2>
        <motion.p variants={fadeInUp} custom={2}>
          Вдохновлённые саморазвитием, мы собрались вместе, чтобы сделать трекинг, “геймификацию привычек” и мотивацию доступными и интересными для каждого.
        </motion.p>
        <motion.ul variants={fadeInUp} custom={3}>
          <li><b>Product-lead:</b> разрабатывает ядро опыта приложения, помогает строить платформу удобной, читаемой и вдохновляющей.</li>
          <li><b>Frontend team:</b> реализует wow‑фичи, верстает красивейший UI, делает мобильную и desktop‑версию.</li>
          <li><b>Backend/backend‑as‑a‑service:</b> настройка API, хранение данных, безопасность.</li>
          <li><b>Дизайнеры:</b> фирменный стиль, гайдлайн и маскоты.</li>
        </motion.ul>
        <motion.p variants={fadeInUp} custom={4}>
          Любой желающий может стать частью команды: пиши на <a href="mailto:support@motivate.dev">support@motivate.dev</a> или через соцсети.<br />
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
          Связаться или стать частью нашего коммьюнити
        </motion.h2>
        <motion.p variants={fadeInUp} custom={2}>
          Есть вопросы, идеи или хочешь попробовать себя в роли эдвайзера, амбассадора, комьюнити-менеджера, волонтёра, тестового пользователя?
          <br />Пиши: <a href="mailto:support@motivate.dev">support@motivate.dev</a> или <a href="https://t.me/motivate_app" target="_blank" rel="noopener noreferrer">в Telegram</a>
        </motion.p>
        <motion.div variants={fadeInUp} custom={3}>
          <b>Instagram:</b> @motivate.dev | <b>Telegram:</b> @motivate_app | <b>Discord:</b> motivate_app
        </motion.div>
      </motion.section>
    </section>
  );
}
