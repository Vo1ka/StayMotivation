import { motion } from 'framer-motion';
import './PrivacyRules.css'
import { IconBook, IconShieldCheck } from '@tabler/icons-react';

export default function RulesPage() {
  const rules = [
    {
      title: 'Дружелюбие и вежливость:',
      text: 'Не допускать агрессии, оскорблений или дискриминации в комьюнити-чатах, группах, комментариях.',
    },
    {
      title: 'Контент по назначению:',
      text: 'Платформа предназначена для целей развития, саморазвития, спорта или хобби. Не допускается размещение рекламы, спама, оскорбительного или противозаконного контента.',
    },
    {
      title: 'Приватность:',
      text: 'Не публикуйте чужие персональные данные без их согласия. Уважайте приватность других участников платформы.',
    },
    {
      title: 'Безопасность:',
      text: 'Не пытайтесь взломать, нарушить работу сервиса, не используйте сторонние автоматические скрипты (“ботов”).',
    },
    {
      title: 'Партнёрства, анонсы, публичные предложения:',
      text: (
        <>Только по согласованию с командой проекта через <a href="mailto:partners@motivate.dev" className="rulespage__link">partners@motivate.dev</a></>
      ),
    },
    {
      title: 'Решение конфликтов:',
      text: (
        <>Если кто-то нарушил правила — пишите модераторам или на <a href="mailto:support@motivate.dev" className="rulespage__link">support@motivate.dev</a>. Все обращения анонимны.</>
      ),
    },
    {
      title: 'Всё для развития:',
      text: 'Главное — позитив! Делайте свой опыт комфортным и помогайте делать Motivate лучше.',
    },
  ];

  return (
    <section className="rulespage" aria-labelledby="rulespage-title" role="region">
    <div className="rulespage__hero">
      <h1 id="rulespage-title" className="rulespage__title">
        Правила сервиса LevelUp{' '}
        <motion.span
          className="rulespage__icon"
          initial={{ scale: 0, rotate: -15, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          aria-hidden="true"
          title="Book icon"
        >
          <IconBook size={28} stroke={1.8} />
        </motion.span>
      </h1>
      <p className="rulespage__subtitle">
        Чтобы платформой было удобно, безопасно и мотивирующе пользоваться — следуйте простым принципам.
      </p>
    </div>
    <div className="rulespage__content">
      <ol className="rulespage__list" aria-label="Правила сервиса">
        {rules.map(({ title, text }, i) => (
          <li key={i} className="rulespage__item">
            <div className="rulespage__item-icon" aria-hidden="true">
              <IconShieldCheck size={20} stroke={1.7} />
            </div>
            <div className="rulespage__item-text">
              <strong>{title}</strong> {text}
            </div>
          </li>
        ))}
      </ol>
      <div className="rulespage__note" role="note">
        Нарушение правил может привести к временной блокировке или удалению профиля. <br />
        Мы за открытость, диалог и честную игру!
      </div>
    </div>
  </section>

  );
}
