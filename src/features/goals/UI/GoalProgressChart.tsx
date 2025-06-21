import { LineChart, Line, XAxis, YAxis, Tooltip } from "recharts";
import type { Goal } from "../../../entities/goal/types";

export function GoalProgressChart({ goal }: { goal: Goal }) {
  const chartData = goal.steps.map((step, i) => ({
    date: step.date,
    value: goal.steps.slice(0, i + 1).reduce((sum, s) => sum + s.progressValue, 0)
  }));

  return (
    <LineChart width={280} height={120} data={chartData}>
      <XAxis dataKey="date" hide />
      <YAxis hide />
      <Tooltip />
      <Line type="monotone" dataKey="value" stroke="#4a90e2" />
    </LineChart>
  );
}
