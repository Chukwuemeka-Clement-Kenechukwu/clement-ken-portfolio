import { getSettingByKey } from "./settings.service.js";

export const getPublicHomepage = async () => {
  const setting = await getSettingByKey("homepage");

  const defaults = {
    introHeading: "",
    introText: "",
    showFeaturedProjects: true,
    showLatestJournal: true,
    showTechnicalArticles: true,
  };

  return {
    ...defaults,
    ...(setting?.value || {}),
  };
};
