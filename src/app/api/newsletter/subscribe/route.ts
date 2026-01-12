import { NextRequest, NextResponse } from 'next/server';
import { collection, addDoc, query, where, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { generateToken, isValidEmail } from '@/lib/newsletter';

export async function POST(request: NextRequest) {
    try {
        const { blogId, email, source } = await request.json();

        // Validate input
        if (!blogId || !email || !source) {
            return NextResponse.json(
                { error: 'Missing required fields' },
                { status: 400 }
            );
        }

        if (!isValidEmail(email)) {
            return NextResponse.json(
                { error: 'Invalid email address' },
                { status: 400 }
            );
        }

        // Check if already subscribed
        const subscribersRef = collection(db, 'blogs', blogId, 'subscribers');
        const q = query(subscribersRef, where('email', '==', email.toLowerCase()));
        const existingSubscribers = await getDocs(q);

        if (!existingSubscribers.empty) {
            const existing = existingSubscribers.docs[0].data();

            if (existing.status === 'active') {
                return NextResponse.json(
                    { error: 'This email is already subscribed' },
                    { status: 400 }
                );
            }

            if (existing.status === 'pending') {
                return NextResponse.json(
                    { message: 'A confirmation email has already been sent. Please check your inbox.' },
                    { status: 200 }
                );
            }

            if (existing.status === 'unsubscribed') {
                // Allow re-subscription
                // We'll update the existing record in a future enhancement
            }
        }

        // Generate tokens
        const confirmationToken = generateToken();
        const unsubscribeToken = generateToken();

        // Create subscriber
        const subscriber = {
            email: email.toLowerCase(),
            blogId,
            status: 'pending',
            subscribedAt: Date.now(),
            source,
            confirmationToken,
            unsubscribeToken
        };

        await addDoc(subscribersRef, subscriber);

        // TODO: Send confirmation email via Resend
        // For now, we'll just return the confirmation URL
        const confirmationUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000'}/${blogId}/subscribe/confirm?token=${confirmationToken}`;

        console.log('Confirmation URL:', confirmationUrl);
        console.log('TODO: Send email via Resend to:', email);

        return NextResponse.json({
            success: true,
            message: 'Please check your email to confirm your subscription!'
        });

    } catch (error) {
        console.error('Subscription error:', error);
        return NextResponse.json(
            { error: 'Failed to process subscription' },
            { status: 500 }
        );
    }
}
