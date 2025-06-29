import React from "react";
import GridLayout from "react-grid-layout"; // убедись в правильном импорте
import WidgetAchievements from "../widgets/Achievements/WidgetAchievements";
import WidgetActivityFeed from "../widgets/Activity/WidgetActivityFeed";
import WidgetGoals from "../widgets/Goals/WidgetGoals";
import ProfileSettingsPanel from "../ProfileSettingsPanel/ProfileSettingsPanel";
// ... другие виджеты

export type WidgetKey = "goals" | "achievements" | "activity"  | 'settings'; // допиши все возможные ключи

const widgetComponents: Record<WidgetKey, React.ComponentType<any>> = {
  goals: WidgetGoals,
  achievements: WidgetAchievements,
  activity: WidgetActivityFeed,
  settings: ProfileSettingsPanel
};

interface WidgetLayoutItem {
  i: WidgetKey;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface WidgetsContainerProps {
  layout: WidgetLayoutItem[];
  widgetsData: Record<WidgetKey, any>;
  activeTab: WidgetKey;
  onLayoutChange: (newLayout: WidgetLayoutItem[]) => void;
  openSettings: () => void;
}

const WidgetsContainer: React.FC<WidgetsContainerProps> = ({
  layout,
  widgetsData,
  onLayoutChange,
  openSettings,
  activeTab
}) => {
  const onLayoutChangeInternal = (newLayout: WidgetLayoutItem[]) => {
    onLayoutChange(newLayout);
  };

  if (layout.length === 0) {
    return <div className="widgets-container__empty">Нет виджетов для отображения</div>;
  }

  return (
    <div className="widgets-container">
      <GridLayout
        className="layout"
        layout={layout}
        cols={12}
        rowHeight={30}
        width={1200}
        onLayoutChange={onLayoutChangeInternal}
        draggableHandle=".widget-header"
      >
        {layout.map(({ i, x, y, w, h }) => {
          const WidgetComponent = widgetComponents[i];
          if (!WidgetComponent) return null;
          return (
            <div key={i} data-grid={{ x, y, w, h }} className="widget-wrapper">
              <WidgetComponent data={widgetsData[i]} openSettings={openSettings} />
            </div>
          );
        })}
      </GridLayout>
    </div>
  );
};

export default WidgetsContainer;
