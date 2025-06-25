export default function ContactsPage() {
  return (
    <section className="page page--contacts">
      <h1 className="page__title">Контакты</h1>
      <div className="page__content">
        <p>Вы можете связаться с нашей командой по следующим каналам:</p>
        <ul className="contacts-list">
          <li>
            <b>Email:</b> <a href="mailto:support@motivate.dev">support@motivate.dev</a>
          </li>
          <li>
            <b>Telegram:</b> <a href="https://t.me/motivate_app" target="_blank" rel="noopener noreferrer">@motivate_app</a>
          </li>
          <li>
            <b>Discord:</b> <a href="https://discord.gg/your-invite" target="_blank" rel="noopener noreferrer">Наш Discord</a>
          </li>
        </ul>
        <p>Также вы можете воспользоваться формой обратной связи, или написать напрямую через <a href="/dashboard">приложение</a>.</p>
        <p>Мы открыты для предложений, обратной связи, партнёрств и новых идей!</p>
      </div>
    </section>
  );
}
