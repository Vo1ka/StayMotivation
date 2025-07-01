import React from "react";
import WidgetAchievements from "../widgets/Achievements/WidgetAchievements";
import WidgetActivityFeed from "../widgets/Activity/WidgetActivityFeed";
import WidgetGoals from "../widgets/Goals/WidgetGoals";
import './WidgetsContainer.css'
import ProfileSettingsPanel from "../ProfileSettingsPanel/ProfileSettingsPanel";

export type WidgetKey = "goals" | "achievements" | "activity" | 'settings' ; 

const widgetComponents: Record<WidgetKey, React.ComponentType<any>> = {
  goals: WidgetGoals,
  achievements: WidgetAchievements,
  activity: WidgetActivityFeed,
  settings: ProfileSettingsPanel
};

interface WidgetsContainerProps {
  widgetsData: Record<WidgetKey, any>;
  activeTab: WidgetKey;
  openSettings: () => void;
}

const WidgetsContainer: React.FC<WidgetsContainerProps> = ({
  widgetsData,
  activeTab,
  openSettings
}) => {
  const WidgetComponent = widgetComponents[activeTab];
  return (
    <div className="widgets-container">
      {WidgetComponent ? (
        <div className="widget-wrapper">
          <WidgetComponent data={widgetsData[activeTab]} openSettings={openSettings} />
        </div>
      ) : (
        <div className="widgets-container__empty">Нет виджета для отображения</div>
      )}
    </div>
  );
};

export default WidgetsContainer;