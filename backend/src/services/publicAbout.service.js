import { getSettingByKey } from "./settings.service.js";

export const getPublicAbout = async () => {
  const [aboutSetting, profileSetting] = await Promise.all([
    getSettingByKey("about"),
    getSettingByKey("profile"),
  ]);

  const about = aboutSetting?.value || {};
  const profile = profileSetting?.value || {};

  return {
    introduction: about.introduction || "",
    personalStory: about.personalStory || "",
    developmentPhilosophy: about.developmentPhilosophy || "",
    technicalSkills: about.technicalSkills || "",
    currentFocus: about.currentFocus || "",

    profileImageUrl: profile.profileImageUrl || "",
    profileImageAltText: profile.profileImageAltText || "Profile photograph",
  };
};
