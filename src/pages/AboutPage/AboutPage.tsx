import './AboutPage.css';

export default function AboutPage() {
  return (
    <section className="aboutpage">
      {/* HERO */}
      <div className="aboutpage__hero">
        <h1 className="aboutpage__title">
          О платформе Motivate:  
          <span className="aboutpage__highlight"> Учись. Действуй. Играй. Вдохновляйся!</span>
        </h1>
        <div className="aboutpage__intro">
          <p>
            Motivate — это не просто очередной трекер задач. Это геймифицированная экосистема для всех, кто хочет прокачать жизнь, окружить себя сообществом поддержки, и делать каждый шаг к целям <b>с восторгом и азартом</b>.
          </p>
          <p>
            Мы создаём место, где привычки становятся играми, прогресс — коллекцией достижений, а каждый день наполнен ощущением “я молодец!”.
          </p>
        </div>
      </div>

      {/* VALUES */}
      <section className="aboutpage__values">
        <h2>Наши принципы</h2>
        <ul>
          <li>
            <b>Дружелюбие и поддержка</b><br />
            Мы верим, что развитие не должно быть одиноким и скучным. Всё веселее — в компании, с лайками, комментариями, призами и челленджами!
          </li>
          <li>
            <b>Геймификация каждого действия</b><br />
            Помогаем фиксировать и маленькие успехи. В Motivate каждый шаг — это ачивка, streak или бейдж, а не “просто отметка”.
          </li>
          <li>
            <b>Универсальность и свобода</b><br />
            В нашем сервисе можно вести что угодно: от учёбы и спорта до хобби и работы. Создавай гибкие цели и треки — или используй шаблоны.
          </li>
          <li>
            <b>Открытость и честность</b><br />
            Не навязываем рекламу. Не торгуем вниманием. Всё делаем для роста и удовольствия.
          </li>
        </ul>
      </section>

      {/* BENEFITS */}
      <section className="aboutpage__benefits">
        <h2>Что ты найдёшь в Motivate?</h2>
        <div className="aboutpage__benefits-list">
          <div className="aboutpage__benefit">
            <div className="aboutpage__benefit-emoji">🎮</div>
            <b>Геймификация целей</b>
            <div>Streak-и, ачивки, уровни, челленджи. Ты — свой главный герой!</div>
          </div>
          <div className="aboutpage__benefit">
            <div className="aboutpage__benefit-emoji">⭐</div>
            <b>Витрина достижений</b>
            <div>Награды за постоянство и прогресс. Все успехи в одном месте.</div>
          </div>
          <div className="aboutpage__benefit">
            <div className="aboutpage__benefit-emoji">🤝</div>
            <b>Социальная энергия</b>
            <div>Друзья, группы, совместные цели, комментарии и поддержка.</div>
          </div>
          <div className="aboutpage__benefit">
            <div className="aboutpage__benefit-emoji">⚡</div>
            <b>Умные шаблоны</b>
            <div>Выбирай готовое или создай своё — спорт, развитие, творчество, учеба, профессиональные задачи и многое другое.</div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="aboutpage__howitworks">
        <h2>Как устроена платформа?</h2>
        <ol>
          <li>
            <b>1. Создаёшь цель:</b> с нуля или по шаблону. Например, “Дочитать 3 книги за месяц”, “30 дней делать зарядку”, “Прокачать разговорный английский”.
          </li>
          <li>
            <b>2. Вносишь прогресс, отмечаешь даже мини-достижения</b> — система автоматически считает процент, выдаёт ачивки, советует быть регулярным.
          </li>
          <li>
            <b>3. Собираешь достижения, streak-и, бейджи</b> — твой прогресс не затеряется, всегда виден в профиле и ленте.
          </li>
          <li>
            <b>4. Делишься успехами</b> — в ленте друзей, группе или всей платформе. Другие могут поддержать, предложить челлендж, пригласить в команду.
          </li>
          <li>
            <b>5. Уже скоро:</b> Групповые цели, лидерборды, рейтинги, совместные марафоны!
          </li>
        </ol>
      </section>

      {/* QUOTE / INSPIRATION */}
      <section className="aboutpage__inspiration">
        <blockquote>
          "Привычки формируются шаг за шагом. Сделай путь к целям игрой — и мечты станут достижимы!”
        </blockquote>
        <cite>— Команда Motivate</cite>
      </section>

      {/* ROADMAP */}
      <section className="aboutpage__roadmap aboutpage__section">
        <h2>Дорожная карта развития</h2>
        <ul>
          <li>👥 Социальная платформа: чат, группы, групповые цели, приглашения друзей</li>
          <li>🤖 AI-коучинг: умные рекомендации по типу целей и персональный фидбек</li>
          <li>📱 Мобильное приложение: Android/iOS для трекинга на ходу</li>
          <li>⭐ Геймификация опыта: уникальные бейджи, уровни профиля, дополнительные челленджи</li>
          <li>🌍 Интернационализация: поддержка платформы на разных языках</li>
          <li>🪄 Мотивационные кампании и ачивки по событиям</li>
          <li>📊 Интеграция с устройствами (шагомеры, фитнес‑браслеты), Google/Apple Health</li>
        </ul>
        <p className="aboutpage__roadmap-note">
          Желаете больше? — Пишите свои идеи на <a href="mailto:support@motivate.dev">support@motivate.dev</a>
          <br/>Ваш фидбек меняет продукт!
        </p>
      </section>

      {/* WHY TRUST SECTION */}
      <section className="aboutpage__trust aboutpage__section">
        <h2>Почему нам доверяют?</h2>
        <ul>
          <li><b>Открытая команда</b> — присоединяйтесь к разработке, предлагайте фичи. Мы строим Motivate вместе с пользователями!</li>
          <li><b>Прозрачная политика</b> — не продаём данные, соблюдаем privacy, нет скрытой монетизации.</li>
          <li><b>Реальные успехи</b> — Motivate помогает людям делать маленькие шаги и большие победы каждый день.</li>
          <li><b>Поддержка 24/7</b> — любые вопросы решаются быстро (support@motivate.dev или через Telegram/Discord).</li>
        </ul>
      </section>


      {/* TEAM OR CALL TO CONTRIBUTION */}
      <section className="aboutpage__team aboutpage__section">
        <h2>Наша команда и сообщество</h2>
        <p>
          Вдохновлённые саморазвитием, мы собрались вместе, чтобы сделать трекинг, “геймификацию привычек” и мотивацию доступными и интересными для каждого.
        </p>
        <ul>
          <li><b>Product-lead:</b> разрабатывает ядро опыта приложения, помогает строить платформу удобной, читаемой и вдохновляющей.</li>
          <li><b>Frontend team:</b> реализует wow‑фичи, верстает красивейший UI, делает мобильную и desktop‑версию.</li>
          <li><b>Backend/backend‑as‑a‑service:</b> настройка API, хранение данных, безопасность.</li>
          <li><b>Дизайнеры:</b> фирменный стиль, гайдлайн и маскоты.</li>
        </ul>
        <p>
          Любой желающий может стать частью команды: пиши на <a href="mailto:support@motivate.dev">support@motivate.dev</a> или через соцсети.<br/>
          <b>#grow_with_us</b>
        </p>
      </section>
    
      {/* CONTACT/CTA */}
      <section className="aboutpage__cta aboutpage__section">
        <h2>Связаться или стать частью нашего коммьюнити</h2>
        <p>
          Есть вопросы, идеи или хочешь попробовать себя в роли эдвайзера, амбассадора, комьюнити-менеджера, волонтёра, тестового пользователя?
          <br />Пиши: <a href="mailto:support@motivate.dev">support@motivate.dev</a> или <a href="https://t.me/motivate_app" target="_blank" rel="noopener noreferrer">в Telegram</a>
        </p>
        <div>
          <b>Instagram:</b> @motivate.dev | <b>Telegram:</b> @motivate_app | <b>Discord:</b> motivate_app
        </div>
      </section>
    </section>
  );
}
