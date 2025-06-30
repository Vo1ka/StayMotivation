import React from 'react';
import './../widget.css'
interface WidgetBaseProps<T = any> {
  data: T[];
  openSettings: (widgetKey: string) => void;
}

const WidgetAchievements = ({ data, openSettings }:WidgetBaseProps) => {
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
              
                <li key={ach.id}>
                  <p>{ach.achievement.title}</p>
                  <p>{ach.achievement.description}</p>
                </li>
              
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
