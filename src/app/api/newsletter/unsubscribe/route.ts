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
                new URL(`/${blogId}/unsubscribe/error?reason=invalid_token`, request.url)
            );
        }

        // Find subscriber by unsubscribe token
        const subscribersRef = collection(db, 'blogs', blogId, 'subscribers');
        const q = query(subscribersRef, where('unsubscribeToken', '==', token));
        const subscribers = await getDocs(q);

        if (subscribers.empty) {
            return NextResponse.redirect(
                new URL(`/${blogId}/unsubscribe/error?reason=token_not_found`, request.url)
            );
        }

        const subscriberDoc = subscribers.docs[0];
        const subscriber = subscriberDoc.data();

        // Check if already unsubscribed
        if (subscriber.status === 'unsubscribed') {
            return NextResponse.redirect(
                new URL(`/${blogId}/unsubscribe/success?already_unsubscribed=true`, request.url)
            );
        }

        // Update subscriber status
        await updateDoc(subscriberDoc.ref, {
            status: 'unsubscribed',
            unsubscribedAt: Date.now()
        });

        // Redirect to success page
        return NextResponse.redirect(
            new URL(`/${blogId}/unsubscribe/success`, request.url)
        );

    } catch (error) {
        console.error('Unsubscribe error:', error);
        const blogId = request.nextUrl.searchParams.get('blogId') || '';
        return NextResponse.redirect(
            new URL(`/${blogId}/unsubscribe/error?reason=server_error`, request.url)
        );
    }
}
