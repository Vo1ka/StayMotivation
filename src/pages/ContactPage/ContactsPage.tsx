import './ContactsPage.css';

export default function ContactsPage() {
  return (
    <section className="contactpage">
      <div className="contactpage__hero">
        <h1 className="contactpage__title">
          Связаться с&nbsp;командой Motivate <span className="contactpage__emoji">🫱🏻‍🫲🏽</span>
        </h1>
        <p className="contactpage__subtitle">
          Будем рады услышать ваше мнение, предложения, идеи, отзывы или даже просто “привет”!
        </p>
      </div>
      
      <div className="contactpage__cards">
        <div className="contactpage__card contactpage__card--email">
          <span className="contactpage__card-emoji">📧</span>
          <div>
            <b>Email поддержки:</b>
            <a href="mailto:support@motivate.dev">support@motivate.dev</a>
            <p>Любые вопросы, пожелания, баги — всё читаем и отвечаем лично!</p>
          </div>
        </div>
        <div className="contactpage__card contactpage__card--telegram">
          <span className="contactpage__card-emoji">💬</span>
          <div>
            <b>Telegram чат:</b>
            <a href="https://t.me/motivate_app" target="_blank" rel="noopener">t.me/motivate_app</a>
            <p>Для быстрой связи, вопросов и комьюнити.</p>
          </div>
        </div>
        <div className="contactpage__card contactpage__card--discord">
          <span className="contactpage__card-emoji">🌐</span>
          <div>
            <b>Discord:</b>
            <a href="https://discord.gg/your-invite" target="_blank" rel="noopener">discord.gg/your-invite</a>
            <p>Обсуждение идей, новые фичи и совместные челленджи.</p>
          </div>
        </div>
      </div>
      
      <div className="contactpage__support">
        <h2>Для обратной связи, отзывов и фидбэка</h2>
        <p>
          Хотите поделиться идеей, предложить партнёрство, спросить&nbsp;о будущем релизе или просто узнать подробнее о платформе? <br />
          Пишите напрямую — на любое письмо или сообщение мы ответим максимально быстро, потому что ценим ОБРАТНУЮ связь.
        </p>
      </div>

      <div className="contactpage__socials">
        <h3>Мы в социальных сетях</h3>
        <div>
          <a href="https://t.me/motivate_app" target="_blank" rel="noopener noreferrer">Telegram</a> &nbsp;|&nbsp;
          <a href="https://discord.gg/your-invite" target="_blank" rel="noopener noreferrer">Discord</a> &nbsp;|&nbsp;
          <a href="mailto:support@motivate.dev" >Email</a>
        </div>
      </div>

      <div className="contactpage__legal">
        <p>Все обращения конфиденциальны и рассматриваются с максимальным вниманием.<br/>
        По вопросам privacy: <a href="mailto:privacy@motivate.dev">privacy@motivate.dev</a></p>
      </div>
    </section>
  );
}
