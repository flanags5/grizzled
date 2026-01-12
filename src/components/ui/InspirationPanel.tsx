'use client';

import { useState, useEffect } from 'react';
import styles from './InspirationPanel.module.css';

interface InspirationItem {
    type: 'image' | 'quote';
    url?: string;
    text: string;
    author: string;
    bgColor?: string;
}

export default function InspirationPanel() {
    const [currentIndex, setCurrentIndex] = useState(0);

    const inspirationItems: InspirationItem[] = [
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1533158326339-7f3cf2404354?auto=format&fit=crop&w=1000&q=80', // Van Gogh Starry Night
            text: "I dream my painting and I paint my dream.",
            author: "Vincent van Gogh"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1561214115-f2f134cc4912?auto=format&fit=crop&w=1000&q=80', // Abstract expressionism
            text: "Every child is an artist. The problem is how to remain an artist once he grows up.",
            author: "Pablo Picasso"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1547891654-e66ed7ebb968?auto=format&fit=crop&w=1000&q=80', // Abstract painting
            text: "Creativity takes courage.",
            author: "Henri Matisse"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1577083552431-6e5fd01aa342?auto=format&fit=crop&w=1000&q=80', // Urban art / Banksy style
            text: "Art should comfort the disturbed and disturb the comfortable.",
            author: "Banksy"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1549490349-8643362247b5?auto=format&fit=crop&w=1000&q=80', // Watercolor
            text: "I shut my eyes in order to see.",
            author: "Paul Gauguin"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&w=1000&q=80', // Pop art style
            text: "Don't think about making art, just get it done.",
            author: "Andy Warhol"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?auto=format&fit=crop&w=1000&q=80', // Classic oil
            text: "Painting is poetry that is seen rather than felt.",
            author: "Leonardo da Vinci"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1541963463532-d68292c34b19?auto=format&fit=crop&w=1000&q=80', // Surreal
            text: "Have no fear of perfection, you'll never reach it.",
            author: "Salvador Dalí"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?auto=format&fit=crop&w=1000&q=80', // Floral art
            text: "I paint flowers so they will not die.",
            author: "Frida Kahlo"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1545989253-02cc26577f88?auto=format&fit=crop&w=1000&q=80', // Nature abstract
            text: "I found I could say things with color and shapes that I couldn't say any other way.",
            author: "Georgia O'Keeffe"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?auto=format&fit=crop&w=1000&q=80', // Minimalist
            text: "Every artist was first an amateur.",
            author: "Ralph Waldo Emerson"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=1000&q=80', // Blackboard with formulas
            text: "Creativity is intelligence having fun.",
            author: "Albert Einstein"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1550963295-019d8a8a61c5?auto=format&fit=crop&w=1000&q=80', // Whimsical
            text: "The creative adult is the child who survived.",
            author: "Ursula K. Le Guin"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=1000&q=80', // Abstract oil painting texture
            text: "Art washes away from the soul the dust of everyday life.",
            author: "Pablo Picasso"
        },
        {
            type: 'quote',
            text: "The role of the artist is to make the revolution irresistible.",
            author: "Toni Cade Bambara",
            bgColor: '#000000'
        },
        {
            type: 'quote',
            text: "Art is not what you see, but what you make others see.",
            author: "Edgar Degas",
            bgColor: '#111111'
        },
        {
            type: 'quote',
            text: "To create one's own world takes courage.",
            author: "Georgia O'Keeffe",
            bgColor: '#0a0a0a'
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=1000&q=80', // Fine Art Detail
            text: "Art enables us to find ourselves and lose ourselves at the same time.",
            author: "Thomas Merton"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1705599775583-bfea92bc1722?auto=format&fit=crop&w=1000&q=80', // Paul Cézanne (Art Institute of Chicago)
            text: "A work of art which did not begin in emotion is not art.",
            author: "Paul Cézanne"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1689016466319-f77129f1a7b6?auto=format&fit=crop&w=1000&q=80', // Vincent van Gogh (Art Institute of Chicago)
            text: "Great things are done by a series of small things brought together.",
            author: "Vincent van Gogh"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1688672407398-69ba645c2aff?auto=format&fit=crop&w=1000&q=80', // Kandinsky (Art Institute of Chicago)
            text: "Color is the keyboard, the eyes are the harmonies, the soul is the piano with many strings.",
            author: "Wassily Kandinsky"
        },
        {
            type: 'image',
            url: 'https://images.unsplash.com/photo-1536924940846-227afb31e2a5?auto=format&fit=crop&w=1000&q=80', // Texture
            text: "I want to touch people with my art. I want them to say, 'he feels deeply, he feels tenderly'.",
            author: "Vincent van Gogh"
        }
    ];

    const [items, setItems] = useState<InspirationItem[]>(inspirationItems);

    useEffect(() => {
        // Simple Fisher-Yates shuffle
        const shuffled = [...inspirationItems];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        setItems(shuffled);
    }, []);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % items.length);
        }, 6000);
        return () => clearInterval(interval);
    }, [items.length]);

    return (
        <div className={styles.container}>
            {items.map((item, index) => (
                <div
                    key={index}
                    className={`${styles.item} ${index === currentIndex ? styles.active : ''}`}
                    style={{ backgroundColor: item.bgColor || 'transparent' }}
                >
                    {item.type === 'image' && (
                        <img src={item.url} alt="Inspiration" className={styles.image} />
                    )}
                    <div className={styles.quote}>
                        <blockquote className={styles.quoteText}>
                            "{item.text}"
                        </blockquote>
                        <cite className={styles.quoteAuthor}>— {item.author}</cite>
                    </div>
                </div>
            ))}
        </div>
    );
}
