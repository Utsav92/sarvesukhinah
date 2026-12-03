/** Categories that are consultations rather than ceremonies, so pages word them differently. */
export const isConsultation = (categorySlug: string) => ["astrology", "muhurat", "vastu"].includes(categorySlug);
