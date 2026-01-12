import { NextRequest, NextResponse } from 'next/server';
import { collection, query, where, getDocs, updateDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase';

export async function GET(request: NextRequest) {
    try {
        const searchParams = request.nextUrl.searchParams;
        const token = searchParams.get('token');
        const blogId = searchParams.get('blogId');

        if (!token || !blogId) {
            return NextResponse.redirect(
                new URL(`/${blogId}/subscribe/error?reason=invalid_token`, request.url)
            );
        }

        // Find subscriber by confirmation token
        const subscribersRef = collection(db, 'blogs', blogId, 'subscribers');
        const q = query(subscribersRef, where('confirmationToken', '==', token));
        const subscribers = await getDocs(q);

        if (subscribers.empty) {
            return NextResponse.redirect(
                new URL(`/${blogId}/subscribe/error?reason=token_not_found`, request.url)
            );
        }

        const subscriberDoc = subscribers.docs[0];
        const subscriber = subscriberDoc.data();

        // Check if already confirmed
        if (subscriber.status === 'active') {
            return NextResponse.redirect(
                new URL(`/${blogId}/subscribe/success?already_confirmed=true`, request.url)
            );
        }

        // Update subscriber status
        await updateDoc(subscriberDoc.ref, {
            status: 'active',
            confirmedAt: Date.now(),
            confirmationToken: null // Remove token after use
        });

        // TODO: Send welcome email if enabled in settings
        console.log('TODO: Send welcome email to:', subscriber.email);

        // Redirect to success page
        return NextResponse.redirect(
            new URL(`/${blogId}/subscribe/success`, request.url)
        );

    } catch (error) {
        console.error('Confirmation error:', error);
        const blogId = request.nextUrl.searchParams.get('blogId') || '';
        return NextResponse.redirect(
            new URL(`/${blogId}/subscribe/error?reason=server_error`, request.url)
        );
    }
}
