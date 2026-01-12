'use client';

import { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { fetchAnalyticsSummary, exportAnalyticsToCSV } from '@/lib/analytics';
import { collection, getDocs, query, where, documentId } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import type { AnalyticsSummary, AnalyticsFilters, DateRange, BlogPost } from '@/types';
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import styles from './page.module.css';

const COLORS = ['#00D4FF', '#FF6B9D', '#FFD93D', '#6BCF7F', '#A78BFA'];

export default function AnalyticsPage() {
    const params = useParams();
    const blogId = params?.blogId as string;
    const { user } = useAuth();

    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState<AnalyticsSummary | null>(null);
    const [dateRange, setDateRange] = useState<DateRange>('30d');
    const [blogName, setBlogName] = useState('My Blog');
    const [postTitles, setPostTitles] = useState<Map<string, string>>(new Map());

    useEffect(() => {
        if (blogId) {
            loadAnalytics();
        }
    }, [blogId, dateRange]);

    const loadAnalytics = async () => {
        setLoading(true);
        try {
            const filters: AnalyticsFilters = { dateRange };
            const data = await fetchAnalyticsSummary(blogId, filters);

            // Fetch post titles for the top posts
            if (data.topPosts.length > 0) {
                const postIds = data.topPosts.map(p => p.postId);
                const postsQuery = query(
                    collection(db, 'blogs', blogId, 'posts'),
                    where(documentId(), 'in', postIds.slice(0, 10)) // Firestore limit
                );
                const postsSnapshot = await getDocs(postsQuery);
                const titles = new Map<string, string>();
                postsSnapshot.docs.forEach(doc => {
                    const postData = doc.data() as BlogPost;
                    titles.set(doc.id, postData.title);
                });
                setPostTitles(titles);

                // Update top posts with titles
                data.topPosts = data.topPosts.map(post => ({
                    ...post,
                    postTitle: titles.get(post.postId) || 'Untitled Post'
                }));

                if (data.overview.topPost) {
                    data.overview.topPost.postTitle = titles.get(data.overview.topPost.postId) || 'Untitled Post';
                }
            }

            setSummary(data);
        } catch (error) {
            console.error('Error loading analytics:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleExport = () => {
        if (summary) {
            exportAnalyticsToCSV(summary, blogName);
        }
    };

    if (loading) {
        return <div className={styles.loading}>Loading analytics...</div>;
    }

    if (!summary) {
        return <div className={styles.error}>Failed to load analytics data</div>;
    }

    // Prepare chart data
    const dailyChartData = summary.dailyStats.map(day => ({
        date: new Date(day.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        views: day.totalViews,
        visitors: day.uniqueVisitors
    }));

    const sourceChartData = [
        { name: 'Direct', value: summary.sourceBreakdown.direct },
        { name: 'Social', value: summary.sourceBreakdown.social },
        { name: 'Search', value: summary.sourceBreakdown.search },
        { name: 'Referral', value: summary.sourceBreakdown.referral },
        { name: 'Unknown', value: summary.sourceBreakdown.unknown }
    ].filter(item => item.value > 0);

    const deviceChartData = [
        { name: 'Desktop', value: summary.deviceBreakdown.desktop },
        { name: 'Mobile', value: summary.deviceBreakdown.mobile },
        { name: 'Tablet', value: summary.deviceBreakdown.tablet }
    ].filter(item => item.value > 0);

    return (
        <div className={styles.container}>
            <header className={styles.header}>
                <h1 className={styles.title}>Analytics Dashboard</h1>
                <div className={styles.controls}>
                    <select
                        value={dateRange}
                        onChange={(e) => setDateRange(e.target.value as DateRange)}
                        className={styles.dateRangeSelect}
                    >
                        <option value="7d">Last 7 days</option>
                        <option value="30d">Last 30 days</option>
                        <option value="90d">Last 90 days</option>
                        <option value="all">All time</option>
                    </select>
                    <button onClick={handleExport} className={styles.exportButton}>
                        Export CSV
                    </button>
                </div>
            </header>

            {/* Overview Cards */}
            <div className={styles.overviewGrid}>
                <div className={styles.card}>
                    <div className={styles.cardLabel}>Total Views</div>
                    <div className={styles.cardValue}>{summary.overview.totalViews.toLocaleString()}</div>
                </div>
                <div className={styles.card}>
                    <div className={styles.cardLabel}>Unique Visitors</div>
                    <div className={styles.cardValue}>{summary.overview.totalUniqueVisitors.toLocaleString()}</div>
                </div>
                <div className={styles.card}>
                    <div className={styles.cardLabel}>Avg. Views/Day</div>
                    <div className={styles.cardValue}>{summary.overview.averageViewsPerDay.toLocaleString()}</div>
                </div>
                <div className={styles.card}>
                    <div className={styles.cardLabel}>Top Post</div>
                    <div className={styles.cardValue} style={{ fontSize: '1rem' }}>
                        {summary.overview.topPost ? summary.overview.topPost.postTitle : 'N/A'}
                    </div>
                    {summary.overview.topPost && (
                        <div className={styles.cardSubtext}>
                            {summary.overview.topPost.views} views
                        </div>
                    )}
                </div>
            </div>

            {/* Views Over Time Chart */}
            <div className={styles.chartSection}>
                <h2 className={styles.sectionTitle}>Views Over Time</h2>
                <div className={styles.chartContainer}>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={dailyChartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                            <XAxis dataKey="date" stroke="#999" />
                            <YAxis stroke="#999" />
                            <Tooltip
                                contentStyle={{
                                    backgroundColor: '#1a1a1a',
                                    border: '1px solid #333',
                                    borderRadius: '8px'
                                }}
                            />
                            <Legend />
                            <Line type="monotone" dataKey="views" stroke="#00D4FF" strokeWidth={2} name="Views" />
                            <Line type="monotone" dataKey="visitors" stroke="#FF6B9D" strokeWidth={2} name="Unique Visitors" />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Top Posts Table */}
            <div className={styles.chartSection}>
                <h2 className={styles.sectionTitle}>Top Posts</h2>
                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th>Post Title</th>
                                <th>Views</th>
                                <th>Unique Visitors</th>
                            </tr>
                        </thead>
                        <tbody>
                            {summary.topPosts.map((post, index) => (
                                <tr key={post.postId}>
                                    <td>
                                        <a href={`/${blogId}/blog/${post.postSlug}`} target="_blank" rel="noopener noreferrer">
                                            {post.postTitle}
                                        </a>
                                    </td>
                                    <td>{post.views.toLocaleString()}</td>
                                    <td>{post.uniqueVisitors.toLocaleString()}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {summary.topPosts.length === 0 && (
                        <div className={styles.emptyState}>No post data available yet</div>
                    )}
                </div>
            </div>

            {/* Traffic Sources & Device Breakdown */}
            <div className={styles.chartsRow}>
                <div className={styles.chartSection}>
                    <h2 className={styles.sectionTitle}>Traffic Sources</h2>
                    <div className={styles.chartContainer}>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie
                                    data={sourceChartData}
                                    cx="50%"
                                    cy="50%"
                                    labelLine={false}
                                    label={({ name, percent }) => `${name} ${percent ? (percent * 100).toFixed(0) : 0}%`}
                                    outerRadius={80}
                                    fill="#8884d8"
                                    dataKey="value"
                                >
                                    {sourceChartData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1a1a1a',
                                        border: '1px solid #333',
                                        borderRadius: '8px'
                                    }}
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className={styles.chartSection}>
                    <h2 className={styles.sectionTitle}>Device Breakdown</h2>
                    <div className={styles.chartContainer}>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={deviceChartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#333" />
                                <XAxis dataKey="name" stroke="#999" />
                                <YAxis stroke="#999" />
                                <Tooltip
                                    contentStyle={{
                                        backgroundColor: '#1a1a1a',
                                        border: '1px solid #333',
                                        borderRadius: '8px'
                                    }}
                                />
                                <Bar dataKey="value" fill="#00D4FF" name="Views" />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}
