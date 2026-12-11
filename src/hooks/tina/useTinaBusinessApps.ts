import { getBusinessAppsPage } from "../../lib/content";
import { useTinaPage } from "./usePage";

export function useTinaBusinessApps() {
  const { data, tinaField } = useTinaPage("business-apps.json", getBusinessAppsPage());
  return { data, tinaField };
}
