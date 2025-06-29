import React from 'react';
import './../widget.css'

const WidgetAchievements = ({ data, openSettings }) => {
  return (
    <div className="widget widget-achievements">
      <header className="widget-header">
        <h3>Достижения</h3>
        <button onClick={() => openSettings('achievements')}>⚙️</button>
      </header>
      <div className="widget-content">
        {data?.length ? (
          <ul>
            {data.map(ach => (
              <li key={ach.id}>{ach.title}</li>
            ))}
          </ul>
        ) : (
          <p>Нет достижений</p>
        )}
      </div>
    </div>
  );
};

export default WidgetAchievements;
