import type { Metadata } from "next";

// SEO
import { pageMetadata } from "@/lib/seo/metadata";
import { SITE_NAME, DEFAULT_DESCRIPTION } from "@/lib/seo/site";
import { JsonLd } from "@/components/seo/JsonLd";
import { organisationJsonLd } from "@/lib/seo/structured-data";

// Layout
import { PageShell } from "@/components/layout/PageShell";

// Homepage Components
import { HeroSlider } from "@/components/home/HeroSlider";
import { QuickActions } from "@/components/home/QuickActions";
import { HomeTimetable } from "@/components/home/HomeTimetable";
import { EventsGrid } from "@/components/home/EventsGrid";
import { ClassStyles } from "@/components/home/ClassStyles";
import { AboutTeaser } from "@/components/home/AboutTeaser";
import { DiscoverBand } from "@/components/home/DiscoverBand";

/**
 * Homepage metadata
 */
export const metadata: Metadata = {
	...pageMetadata({
		title: {
			absolute: `${SITE_NAME} | Dance Classes in London`,
		},
		description: DEFAULT_DESCRIPTION,
		path: "/",
	}),

	verification: {
		other: {
			"business-profile-verification":
				"xMffBopVA3viVZYsJUNqwbjTnsS1zXjtkwCLnhah2Ek",
		},
	},
};

/**
 * Revalidate every 15 minutes to keep timetable
 * and event information up to date.
 */
export const revalidate = 900;

/**
 * Homepage
 */
export default function Home() {
	return (
		<PageShell>
			<JsonLd data={organisationJsonLd()} />

			<HeroSlider />
			<QuickActions />
			<HomeTimetable />
			<EventsGrid />
			<ClassStyles />
			<AboutTeaser />
			<DiscoverBand />
		</PageShell>
	);
}