import React from "react";
import { motion } from "framer-motion";
import {
  IconUser,
  IconUsers,
  IconMessageCircle,
  IconShieldCheck,
  IconTrash,
  IconDeviceMobile,
  IconMail,
  IconHeart,
  IconAlertCircle,
  IconBuildingCommunity
} from "@tabler/icons-react";
import './FAQPage.css'

const fadeInUp = {
  hidden: { opacity: 0, y: 20 },
  visible: (i = 1) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, type: "spring", stiffness: 70 },
  }),
};

export default function FAQPage() {
  return (
    <section className="faqpage dark">
      <motion.div
        className="faqpage__hero"
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
      >
        <motion.h1 className="faqpage__title" variants={fadeInUp} custom={1}>
          Частые вопросы о LevelUp{" "}
          <span className="faqpage__emoji" aria-label="вопрос">
            <IconUser size={36} stroke={1.8} />
          </span>
        </motion.h1>
        <motion.p className="faqpage__subtitle" variants={fadeInUp} custom={2}>
          Ответы на самые популярные вопросы от новых и опытных пользователей.
          <br />
          Не нашли ответа? —{" "}
          <a href="mailto:support@LevelUp.dev">Напишите нам</a>!
        </motion.p>
      </motion.div>

      <motion.div
        className="faqpage__content"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.3 }}
      >
        {[
          {
            title: "Общие вопросы",
            faqs: [
              {
                question: "Что такое LevelUp?",
                answer:
                  "Это платформа для геймифицированного трекинга привычек, целей, проектов, с фокусом на мотивацию, достижения, поддержку сообщества и красивый визуал.",
                icon: <IconShieldCheck size={24} />,
              },
              {
                question: "LevelUp — это бесплатно?",
                answer:
                  "Да! Все основные функции доступны всегда бесплатно. Будут опциональные премиум‑фичи для продвинутых пользователей — их добавим честно и без навязывания.",
                icon: <IconHeart size={24} />,
              },
            ],
          },
          {
            title: "Функционал",
            faqs: [
              {
                question: "Какие типы целей я могу отслеживать?",
                answer:
                  "Любые: спорт, учеба, привычки, проекты, здоровье, хобби, творчество. Мы специально сделали гибкую систему шаблонов!",
                icon: <IconUsers size={24} />,
              },
              {
                question: "Как работает геймификация?",
                answer:
                  "Вы получаете достижения (“ачивки”), streak за регулярность, трофеи, бейджи, соревновательный элемент через группы и друзей.",
                icon: <IconMessageCircle size={24} />,
              },
              {
                question: "Можно ли трекать цели анонимно?",
                answer:
                  "Да! Любую цель или сферу можно сделать приватной, а профиль — скрыт от других.",
                icon: <IconUser size={24} />,
              },
              {
                question: "Что такое streak?",
                answer:
                  "Это серия дней, когда вы вносите прогресс без пропуска. Например, “7 дней подряд”, “30 дней без разрыва” — получайте ачивки!",
                icon: <IconAlertCircle size={24} />,
              },
            ],
          },
          {
            title: "Дружественность и поддержка",
            faqs: [
              {
                question: "Как мне пригласить друзей и участвовать в группах?",
                answer:
                  "Во вкладке “Друзья” — можно найти пользователей по email/никнейму. В группах (“Группы”) создаёте команду, приглашаете ссылкой или ищете открытые!",
                icon: <IconUsers size={24} />,
              },
              {
                question: "Можно ли комментировать и делиться успехом?",
                answer:
                  "Да! Платформа строится на поддержке и обмене. Лента событий и комменты внутри групп — наш драйв.",
                icon: <IconMessageCircle size={24} />,
              },
            ],
          },
          {
            title: "Технические вопросы",
            faqs: [
              {
                question: "Где хранятся мои данные? Это безопасно?",
                answer:
                  "Да. Все данные шифруются и хранятся на защищенных серверах в ЕС. Приватные цели — только для вас.",
                icon: <IconShieldCheck size={24} />,
              },
              {
                question: "Можно ли удалить/забрать свои данные?",
                answer:
                  "Без проблем. В настройках профиля нажмите “Удалить данные” или напишите на privacy@LevelUp.dev.",
                icon: <IconTrash size={24} />,
              },
              {
                question: "Выйдет ли мобильное приложение?",
                answer:
                  "Да — релиз планируется в текущем Roadmap (см. страницу \"О проекте\"). Будет на Android и iOS!",
                icon: <IconDeviceMobile size={24} />,
              },
            ],
          },
          {
            title: "О будущем и развитии",
            faqs: [
              {
                question: "Можно ли предлагать новые фичи или багфиксы?",
                answer:
                  "Очень хотим! Напишите нам на почту или войдите в Telegram/Discord.",
                icon: <IconMail size={24} />,
              },
              {
                question: "Как принять участие в развитии или стать амбассадором?",
                answer:
                  "Заполните форму (будет позже) или напишите напрямую. Мы всегда рады новым участникам!",
                icon: <IconBuildingCommunity size={24} />,
              },
            ],
          },
        ].map(({ title, faqs }, sectionIdx) => (
          <motion.div key={sectionIdx} className="faqpage__section" variants={fadeInUp} custom={sectionIdx + 1}>
            <h2>{title}</h2>
            <div className="faqpage__block">
              {faqs.map(({ question, answer, icon }, i) => (
                <div key={i} className="faqpage__item">
                  <span className="faqpage__item-icon">{icon}</span>
                  <div>
                    <b>{question}</b>
                    <p>{answer}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        ))}

        <motion.div className="faqpage__section faqpage__section--center" variants={fadeInUp} custom={99}>
          <b>Просто спросите: </b>
          <a href="mailto:support@LevelUp.dev">support@LevelUp.dev</a>
          <div className="faqpage__thanks" aria-label="Спасибо">
            <IconHeart size={24} stroke={1.8} />
          </div>
        </motion.div>
      </motion.div>
    </section>
  );
}
