'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Subscriber } from '@/types/newsletter';
import { getSubscriberStats } from '@/lib/newsletter';
import styles from './page.module.css';

export default function SubscribersPage() {
    const params = useParams();
    const blogId = params?.blogId as string;
    const [subscribers, setSubscribers] = useState<Subscriber[]>([]);
    const [filteredSubscribers, setFilteredSubscribers] = useState<Subscriber[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'pending' | 'unsubscribed'>('all');

    useEffect(() => {
        fetchSubscribers();
    }, [blogId]);

    useEffect(() => {
        filterSubscribers();
    }, [subscribers, searchTerm, statusFilter]);

    const fetchSubscribers = async () => {
        if (!blogId) return;

        try {
            const subscribersRef = collection(db, 'blogs', blogId, 'subscribers');
            const q = query(subscribersRef, orderBy('subscribedAt', 'desc'));
            const snapshot = await getDocs(q);

            const fetchedSubscribers = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            })) as Subscriber[];

            setSubscribers(fetchedSubscribers);
        } catch (error) {
            console.error('Error fetching subscribers:', error);
        } finally {
            setLoading(false);
        }
    };

    const filterSubscribers = () => {
        let filtered = subscribers;

        // Filter by status
        if (statusFilter !== 'all') {
            filtered = filtered.filter(sub => sub.status === statusFilter);
        }

        // Filter by search term
        if (searchTerm) {
            filtered = filtered.filter(sub =>
                sub.email.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredSubscribers(filtered);
    };

    const handleExportCSV = () => {
        const csvContent = [
            ['Email', 'Status', 'Subscribed At', 'Confirmed At', 'Source'].join(','),
            ...filteredSubscribers.map(sub => [
                sub.email,
                sub.status,
                new Date(sub.subscribedAt).toISOString(),
                sub.confirmedAt ? new Date(sub.confirmedAt).toISOString() : '',
                sub.source
            ].join(','))
        ].join('\n');

        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `subscribers-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        window.URL.revokeObjectURL(url);
    };

    const stats = getSubscriberStats(subscribers);

    if (loading) {
        return <div className={styles.loading}>Loading subscribers...</div>;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div>
                    <h1 className={styles.title}>Subscribers</h1>
                    <p className={styles.subtitle}>Manage your newsletter subscribers</p>
                </div>
                <button onClick={handleExportCSV} className={styles.exportButton}>
                    Export CSV
                </button>
            </div>

            {/* Stats Cards */}
            <div className={styles.statsGrid}>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.total}</div>
                    <div className={styles.statLabel}>Total</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.active}</div>
                    <div className={styles.statLabel}>Active</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.pending}</div>
                    <div className={styles.statLabel}>Pending</div>
                </div>
                <div className={styles.statCard}>
                    <div className={styles.statValue}>{stats.unsubscribed}</div>
                    <div className={styles.statLabel}>Unsubscribed</div>
                </div>
            </div>

            {/* Filters */}
            <div className={styles.filters}>
                <input
                    type="text"
                    placeholder="Search by email..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className={styles.searchInput}
                />
                <div className={styles.statusFilters}>
                    {(['all', 'active', 'pending', 'unsubscribed'] as const).map(status => (
                        <button
                            key={status}
                            onClick={() => setStatusFilter(status)}
                            className={`${styles.filterButton} ${statusFilter === status ? styles.filterButtonActive : ''}`}
                        >
                            {status.charAt(0).toUpperCase() + status.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            {/* Subscribers Table */}
            <div className={styles.tableContainer}>
                {filteredSubscribers.length === 0 ? (
                    <div className={styles.emptyState}>
                        <p>No subscribers found</p>
                    </div>
                ) : (
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Email</th>
                                <th>Status</th>
                                <th>Source</th>
                                <th>Subscribed</th>
                                <th>Confirmed</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredSubscribers.map(subscriber => (
                                <tr key={subscriber.id}>
                                    <td className={styles.emailCell}>{subscriber.email}</td>
                                    <td>
                                        <span className={`${styles.statusBadge} ${styles[subscriber.status]}`}>
                                            {subscriber.status}
                                        </span>
                                    </td>
                                    <td className={styles.sourceCell}>
                                        {subscriber.source.replace('_', ' ')}
                                    </td>
                                    <td className={styles.dateCell}>
                                        {new Date(subscriber.subscribedAt).toLocaleDateString()}
                                    </td>
                                    <td className={styles.dateCell}>
                                        {subscriber.confirmedAt
                                            ? new Date(subscriber.confirmedAt).toLocaleDateString()
                                            : '-'
                                        }
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}
