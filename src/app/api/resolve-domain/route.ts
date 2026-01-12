import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const domain = searchParams.get('domain');

    if (!domain) {
        return NextResponse.json({ error: 'Domain required' }, { status: 400 });
    }

    try {
        const docRef = doc(db, 'domains', domain);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
            return NextResponse.json({ blogId: docSnap.data().blogId });
        } else {
            return NextResponse.json({ error: 'Domain not found' }, { status: 404 });
        }
    } catch (error) {
        console.error('Error resolving domain:', error);
        return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
    }
}
