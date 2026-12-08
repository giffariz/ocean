import { Metadata } from "next";

export const sharedMetadata: Metadata = {
    title: "OCEAN - Personality Test",
    description: "A Big Five test built on IPIP items. 40 or 140 questions, scored in your browser.",
    keywords: [
        "Giffari Zakawaly",
        "OCEAN",
        "OCEAN Personality Test",
        "OCEAN Big 5",
        "Big 5",
        "Big 5 Personality Test",
        "Personality",
        "Personality Test",
        "Openness",
        "Conscientiousness",
        "Extraversion",
        "Agreeableness",
        "Neuroticism",
    ],
    authors: [{ name: "Giffari Zakawaly", url: "https://ocean.giffariz.com" }],
    creator: "Giffari Zakawaly",
    metadataBase: new URL("https://ocean.giffariz.com"),
    robots: { index: true, follow: true },
    openGraph: {
        title: "OCEAN - Personality Test",
        description:
            "A Big Five test built on IPIP items. 40 or 140 questions, scored in your browser.",
        url: "https://ocean.giffariz.com",
        siteName: "OCEAN - Personality Test",
        images: [
            {
                url: "/og.webp",
                width: 1200,
                height: 630,
                alt: "OCEAN - Personality Test",
            },
        ],
        locale: "id_ID",
        type: "website",
    },
    twitter: {
        card: "summary_large_image",
        title: "OCEAN - Personality Test",
        description:
            "A Big Five test built on IPIP items. 40 or 140 questions, scored in your browser.",
        images: ["/og.webp"],
    },
};
