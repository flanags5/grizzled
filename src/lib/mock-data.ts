import { BlogPost } from '@/types';

export const MOCK_POSTS: BlogPost[] = [
    {
        id: '1',
        title: 'The Beauty of Raw Concrete',
        slug: 'raw-concrete',
        excerpt: 'Exploring the brutalist aesthetic in modern web design.',
        content: `
# The Beauty of Raw Concrete

Brutalism in web design is not just about being "ugly" or "raw". It's about honesty. It's about showing the underlying structure of the page, the grid, the code.

## Why Concrete?

Concrete is a material that doesn't hide what it is. It's strong, durable, and unpretentious. In web design, this translates to:

- **Bold Typography**: Using fonts that demand attention.
- **High Contrast**: Black and white, with occasional splashes of color.
- **Grid Systems**: Visible or implied grids that structure the content.

> "Design is not just what it looks like and feels like. Design is how it works." - Steve Jobs

But in the context of brutalism, design is also about how it *feels* to the gut. It's visceral.

### The Industrial Aesthetic

We are seeing a resurgence of industrial aesthetics. Exposed pipes in architecture, exposed code in design. It's a reaction against the overly polished, "delightful" interfaces of the last decade.

![Industrial Design](https://images.unsplash.com/photo-1518091043644-c1d4457512c6?q=80&w=2830&auto=format&fit=crop)

We want something real.
    `,
        coverImage: 'https://images.unsplash.com/photo-1518091043644-c1d4457512c6?q=80&w=2830&auto=format&fit=crop',
        published: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: ['Design', 'Brutalism'],
    },
    {
        id: '2',
        title: 'Typography as Structure',
        slug: 'typography-structure',
        excerpt: 'How bold fonts create the architecture of a page.',
        content: `
# Typography as Structure

Text is not just content; it is visual form. Typography creates the skeleton of a page, the grid upon which everything else hangs.

## The Power of Scale

When you make text large, you make a statement. When you make it small, you create intimacy. The relationship between sizes creates rhythm.

### Video: Typography in Motion

[video](https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4)

*Above: A demonstration of how typography moves and breathes in digital space.*

## Choosing the Right Font

- **Geometric Sans**: For precision and modernity
- **Humanist Sans**: For warmth and approachability  
- **Serif**: For tradition and authority

The choice is never arbitrary. Every font carries meaning.
    `,
        coverImage: 'https://images.unsplash.com/photo-1561070791-2526d30994b5?q=80&w=2000&auto=format&fit=crop',
        published: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: ['Typography', 'Video', 'Design'],
    },
    {
        id: '3',
        title: 'Negative Space',
        slug: 'negative-space',
        excerpt: 'Why emptiness is the most important element.',
        content: '# Negative Space\n\nSpace is breath.',
        coverImage: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?q=80&w=2947&auto=format&fit=crop',
        published: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: ['Minimalism', 'Design'],
    },
    {
        id: '4',
        title: 'Industrial Interfaces',
        slug: 'industrial-interfaces',
        excerpt: 'Designing for function and clarity.',
        content: '# Industrial Interfaces\n\nFunction over form, always.',
        coverImage: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?q=80&w=2940&auto=format&fit=crop',
        published: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: ['UI/UX', 'Design'],
    },
    {
        id: '5',
        title: 'Monochrome Palettes',
        slug: 'monochrome',
        excerpt: 'Using a single color to tell a story.',
        content: '# Monochrome\n\nColor should be used with purpose.',
        coverImage: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?q=80&w=2940&auto=format&fit=crop',
        published: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: ['Color', 'Design'],
    },
    {
        id: '6',
        title: 'Data-Driven Design',
        slug: 'data-driven-design',
        excerpt: 'Using metrics and visualization to inform design decisions.',
        content: `
# Data-Driven Design

Design without data is just decoration. Let's explore how metrics and visualization drive better design decisions.

## Growth Metrics

Our user engagement has grown steadily over the past year. Here's the data:

` + '```component:LineChart' + `
{
  "data": [1200, 1850, 2400, 3100, 3800, 4500],
  "labels": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
  "title": "Monthly Active Users",
  "color": "#00D4FF"
}
` + '```' + `

The trend shows consistent month-over-month growth, with an average increase of 25% per month.

## Feature Adoption

Different features see varying levels of adoption. Understanding these patterns helps prioritize development:

` + '```component:BarChart' + `
{
  "data": [85, 72, 68, 45, 38],
  "labels": ["Search", "Filter", "Export", "Share", "Print"],
  "title": "Feature Usage (%)",
  "color": "#8B5CF6"
}
` + '```' + `

Search and filtering are clearly the most-used features, while sharing and printing lag behind.

## Design Implications

What does this data tell us?

- **Focus on core features**: Search and filtering deserve the most attention
- **Simplify secondary features**: Share and print could be consolidated
- **Maintain momentum**: The growth trend suggests our current approach is working

> "In God we trust. All others must bring data." - W. Edwards Deming

Data doesn't replace intuition—it informs it. The best designs balance quantitative insights with qualitative understanding of user needs.

## Measuring Success

Key metrics to track:
- **Engagement rate**: Time spent per session
- **Completion rate**: Tasks finished vs. abandoned
- **Error rate**: User mistakes and corrections
- **Satisfaction**: NPS and user feedback

When these metrics improve, you know your design is working.
        `,
        coverImage: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?q=80&w=2940&auto=format&fit=crop',
        published: true,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        tags: ['Data', 'Design', 'Analytics'],
    },
];

// Helper function to get previous and next posts
export function getAdjacentPosts(currentSlug: string) {
    const currentIndex = MOCK_POSTS.findIndex((post) => post.slug === currentSlug);

    if (currentIndex === -1) {
        return { prevPost: null, nextPost: null };
    }

    const prevPost = currentIndex > 0 ? MOCK_POSTS[currentIndex - 1] : null;
    const nextPost = currentIndex < MOCK_POSTS.length - 1 ? MOCK_POSTS[currentIndex + 1] : null;

    return { prevPost, nextPost };
}
