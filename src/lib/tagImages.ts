export const TAG_IMAGE_MAP: Record<string, string> = {
    // Tech (Existing)
    'tech': 'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=1200&q=80',

    // Personal (Existing)
    'personal': 'https://images.unsplash.com/photo-1499750310159-52f0f834631e?auto=format&fit=crop&w=1200&q=80',

    // Product (New)
    'product': 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80', // Product design / minimalistic

    // Science (Existing)
    'science': 'https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=80',

    // Art (Existing)
    'art': 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1200&q=80',

    // Books (New)
    'books': 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1200&q=80', // Library / Books
    'book': 'https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1200&q=80',

    // Entrepreneurship (Mapped to Business)
    'entrepreneurship': 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80', // Work / Team / Startup

    // Broc (Company - Use energetic/green/startup vibe)
    'broc': 'https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=1200&q=80', // Team/Success vibe OR could use green vegetable if literal, assuming Startup vibe for now

    // Test (New)
    'test': 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80', // Data / Lab / Screen
};

export const DEFAULT_IMAGE = 'https://images.unsplash.com/photo-1507925921958-8a62f3d1a50d?auto=format&fit=crop&w=1200&q=80';

export function getGenericImageForTags(tags: string[] = []): string {
    if (!tags || tags.length === 0) return DEFAULT_IMAGE;

    const normalizedTags = tags.map(t => t.toLowerCase().trim());

    // 1. Exact or Direct Mapping Check
    for (const tag of normalizedTags) {
        if (TAG_IMAGE_MAP[tag]) return TAG_IMAGE_MAP[tag];
    }

    // 2. Keyword check for the specific user list
    for (const tag of normalizedTags) {
        if (tag.includes('tech')) return TAG_IMAGE_MAP['tech'];
        if (tag.includes('personal') || tag.includes('life')) return TAG_IMAGE_MAP['personal'];
        if (tag.includes('product')) return TAG_IMAGE_MAP['product'];
        if (tag.includes('science')) return TAG_IMAGE_MAP['science'];
        if (tag.includes('art') || tag.includes('design')) return TAG_IMAGE_MAP['art'];
        if (tag.includes('book') || tag.includes('read')) return TAG_IMAGE_MAP['books'];
        if (tag.includes('broc')) return TAG_IMAGE_MAP['broc'];
        if (tag.includes('entrepreneur') || tag.includes('startup') || tag.includes('business')) return TAG_IMAGE_MAP['entrepreneurship'];
        if (tag.includes('test')) return TAG_IMAGE_MAP['test'];
    }

    return DEFAULT_IMAGE;
}
