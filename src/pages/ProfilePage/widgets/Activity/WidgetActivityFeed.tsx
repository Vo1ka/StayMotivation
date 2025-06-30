import React from 'react';
import './../widget.css'

interface WidgetBaseProps<T = any> {
  data: T[];
  openSettings: (widgetKey: string) => void;
}


const WidgetActivityFeed = ({ data, openSettings }:WidgetBaseProps) => {
  return (
    <div className="widget widget-activity">
      <header className="widget-header">
        <h3>Активность</h3>
        <button onClick={() => openSettings('activity')}>⚙️</button>
      </header>
      <div className="widget-content">
        {data?.length ? (
          <ul>
            {data.map((item, idx) => (
              <li key={idx}>{item.text}</li>
            ))}
          </ul>
        ) : (
          <p>Нет активности</p>
        )}
      </div>
    </div>
  );
};

export default WidgetActivityFeed;
