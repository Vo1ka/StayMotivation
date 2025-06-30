import React from 'react';
import './../widget.css'

interface WidgetBaseProps<T = any> {
  data: T[];
  openSettings: (widgetKey: string) => void;
}


const WidgetGoals = ({ data, openSettings }:WidgetBaseProps) => {
  return (
    <div className="widget widget-goals">
      <header className="widget-header">
        <h3>Цели</h3>
        <button onClick={() => openSettings('goals')}>⚙️</button>
      </header>
      <div className="widget-content">
        {data?.length ? (
          <ul>
            {data.map(goal => (
              <li key={goal.id}>{goal.title}</li>
            ))}
          </ul>
        ) : (
          <p>Нет целей</p>
        )}
      </div>
    </div>
  );
};

export default WidgetGoals;
