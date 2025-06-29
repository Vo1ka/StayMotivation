import { IconLock } from '@tabler/icons-react';
import { motion } from 'framer-motion';
import './PrivacyPage.css'

const PrivacyPage = () => (
  <section className="privacypage" aria-labelledby="privacypage-title" role="region">
    <div className="privacypage__hero">
      <h1 id="privacypage-title" className="privacypage__title">
        Политика конфиденциальности Motivate{' '}
        <motion.span
          className="privacypage__icon"
          initial={{ scale: 0, rotate: -15, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 300, damping: 20 }}
          aria-hidden="true"
          title="Lock icon"
        >
          <IconLock size={28} stroke={1.8} />
        </motion.span>
      </h1>
      <p className="privacypage__subtitle">
        Мы заботимся о вашей безопасности и делаем всё, чтобы ваши данные были защищены и не использовались во вред.
      </p>
    </div>

    <div className="privacypage__content">
      <section aria-labelledby="data-collection">
        <h2 id="data-collection">Какие данные мы собираем?</h2>
        <ul>
          <li>Только то, что вы сами указываете — имя, email, аватар (если пожелаете), информацию о целях и прогрессе.</li>
          <li>Технические данные (лог IP-адреса, информация о браузере) — лишь для аналитики и защиты от спама.</li>
        </ul>
      </section>

      <section aria-labelledby="why-needed">
        <h2 id="why-needed">Зачем это нужно?</h2>
        <ul>
          <li>Для предоставления удобного функционала трекинга;</li>
          <li>Для персонализации интерфейса и показа только вашего прогресса;</li>
          <li>Для вашей же безопасности (например, восстановление доступа, защита от злонамеренных действий).</li>
        </ul>
      </section>

      <section aria-labelledby="who-sees">
        <h2 id="who-sees">Кто видит ваши данные?</h2>
        <p>
          Только вы и те пользователи, кому вы разрешили доступ (например, ваши друзья — если профиль не скрыт). 
          Ваши приватные цели и сферы всегда скрыты по умолчанию.
        </p>
        <ul>
          <li>Мы <b>не передаём</b> данные третьим лицам и не используем их для рекламы.</li>
          <li>Доступ к данным строго регулируется в пределах платформы.</li>
        </ul>
      </section>

      <section aria-labelledby="modify-data">
        <h2 id="modify-data">Удалить или изменить данные?</h2>
        <p>
          Вы всегда можете изменить или удалить любую информацию или свой аккаунт: зайдите в раздел "Профиль" и выберите "Удалить профиль" или "Изменить данные".
        </p>
      </section>

      <section aria-labelledby="cookies-analytics">
        <h2 id="cookies-analytics">Cookies и аналитика</h2>
        <p>
          Мы используем только необходимые cookies для работы платформы.<br/>
          Анонимная аналитика помогает улучшать сервис, но не содержит информации о ваших целях или личных данных.
        </p>
      </section>

      <section aria-labelledby="your-rights">
        <h2 id="your-rights">Ваши права</h2>
        <ul>
          <li>Вы всегда можете:</li>
          <ul>
            <li>посмотреть, какие данные записаны;</li>
            <li>запросить удаление или передачу копии данных;</li>
            <li>настроить приватность для своих целей и профиля;</li>
          </ul>
        </ul>
      </section>

      <section aria-labelledby="contact">
        <h2 id="contact">Связь</h2>
        <p>
          По вопросам privacy и безопасности данных: <a href="mailto:privacy@motivate.dev" className="privacypage__link">privacy@motivate.dev</a> — отвечаем лично.<br/>
          Подробнее об общих правилах платформы читайте в разделе <a href="/rules" className="privacypage__link">Правила</a>.
        </p>
        <p>Мы придерживаемся принципов #GDPR и #userFirst.</p>
      </section>
    </div>
  </section>
);

export default PrivacyPage;