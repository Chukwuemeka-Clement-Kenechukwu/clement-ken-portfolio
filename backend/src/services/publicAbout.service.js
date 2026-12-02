import { getSettingByKey } from "./settings.service.js";

export const getPublicAbout = async () => {
  const setting = await getSettingByKey("about");

  return (
    setting?.value || {
      introduction: "",
      personalStory: "",
      developmentPhilosophy: "",
      technicalSkills: "",
      currentFocus: "",
    }
  );
};
