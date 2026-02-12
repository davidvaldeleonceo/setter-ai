import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://setterai.com";

  return [
    {
      url: `${baseUrl}/en`,
      lastModified: new Date(),
      alternates: {
        languages: {
          en: `${baseUrl}/en`,
          es: `${baseUrl}/es`,
        },
      },
    },
    {
      url: `${baseUrl}/en/auth/sign-in`,
      lastModified: new Date(),
      alternates: {
        languages: {
          en: `${baseUrl}/en/auth/sign-in`,
          es: `${baseUrl}/es/auth/sign-in`,
        },
      },
    },
    {
      url: `${baseUrl}/en/auth/sign-up`,
      lastModified: new Date(),
      alternates: {
        languages: {
          en: `${baseUrl}/en/auth/sign-up`,
          es: `${baseUrl}/es/auth/sign-up`,
        },
      },
    },
  ];
}
