import client from "../../../tina/__generated__/client";
import { getSiteSettings } from "../../lib/content";
import { makeTinaField, normalizeLike, sharedQuery, useTinaData } from "./core";

export function useTinaSettings() {
  const staticContent = getSiteSettings();

  const result = useTinaData(
    staticContent,
    () => sharedQuery<any>("settings", () => client.queries.siteSettings({ relativePath: "settings.json" }) as any),
    (queryData: any) => normalizeLike(queryData.siteSettings, staticContent),
  );

  const rawSiteSettings = result.tinaData
    ? (result.tinaData as any).siteSettings
    : null;

  const tinaField = makeTinaField(rawSiteSettings);

  return { data: result.data, tinaField, rawSiteSettings };
}
