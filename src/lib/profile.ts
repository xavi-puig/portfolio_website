export const profile = {
  name: process.env.NEXT_PUBLIC_PROFILE_NAME || "Xavier Puig",
  title: process.env.NEXT_PUBLIC_PROFILE_TITLE || "Senior Product Manager",
  bio:
    process.env.NEXT_PUBLIC_PROFILE_BIO ||
    "Senior Product Manager and former Senior Product Designer, using product taste and first principles to build AI products people love.",
  focus: ["AI-powered product management"],
  tagline: "field notes on building products with AI.",
  linkedin: "https://www.linkedin.com/in/xpuig1/",
  github: "https://github.com/xavi-puig",
  avatarUrl: "/avatar.jpg", // Place your photo at public/avatar.jpg
};
