import React, { useState } from 'react';
import axios from 'axios';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
  LineChart, Line, CartesianGrid
} from 'recharts';
import { Search, Loader2, Star, ThumbsUp, ThumbsDown, Minus, TrendingUp } from 'lucide-react';

const COLORS = ['#10b981', '#ef4444', '#64748b'];

function App() {
  const [query, setQuery] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setData(null);

    try {
      // Points to Flask backend endpoint (make sure Flask is running on port 5000)
      const response = await axios.get(`http://localhost:5000/api/search?url=${encodeURIComponent(query)}`);
      setData(response.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch data. Ensure the backend server is running and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container dark-theme">
      {/* Background Shapes for Glassmorphism Effect */}
      <div className="bg-shape shape-1"></div>
      <div className="bg-shape shape-2"></div>

      <header className="header">
        <div className="logo-container">
          <TrendingUp className="logo-icon" size={32} />
          <h1>Nexus <span>Review Analytics</span></h1>
        </div>
        <p className="subtitle">AI-powered sentiment analysis for product discovery</p>

        <form onSubmit={handleSearch} className="search-box">
          <input
            type="text"
            placeholder="Enter a product URL (e.g. https://amazon.com/dp/B08N5WRWNW)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            disabled={loading}
          />
          <button type="submit" disabled={loading}>
            {loading ? <Loader2 className="animate-spin" size={20} /> : <Search size={20} />}
          </button>
        </form>
      </header>

      {error && (
        <div className="error-message">
          <p>{error}</p>
        </div>
      )}

      {data && (
        <main className="dashboard z-10">
          <section className="stats-row">
            <div className="stat-card glass flex flex-col justify-center items-center p-6 text-center">
              <h3>Total Reviews</h3>
              <div className="value primary-gradient-text">{data.total_reviews}</div>
              <p className="detail">Scraped from Web</p>
            </div>
            <div className="stat-card glass flex flex-col justify-center items-center p-6 text-center">
              <h3>Positive Sentiment</h3>
              <div className="value success-text">
                {((data.sentiment_distribution.positive / data.total_reviews) * 100).toFixed(1)}%
              </div>
              <p className="detail">{data.sentiment_distribution.positive} reviews</p>
            </div>
            <div className="stat-card glass flex flex-col justify-center items-center p-6 text-center">
              <h3>Negative Sentiment</h3>
              <div className="value danger-text">
                {((data.sentiment_distribution.negative / data.total_reviews) * 100).toFixed(1)}%
              </div>
              <p className="detail">{data.sentiment_distribution.negative} reviews</p>
            </div>
          </section>

          <section className="charts-grid">
            <div className="chart-card glass p-6 fade-up" style={{ animationDelay: '0.1s' }}>
              <h3 className="chart-title">Sentiment Distribution</h3>
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Positive', value: data.sentiment_distribution.positive },
                        { name: 'Negative', value: data.sentiment_distribution.negative },
                        { name: 'Neutral', value: data.sentiment_distribution.neutral }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={80}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {COLORS.map((color, index) => (
                        <Cell key={`cell-${index}`} fill={color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}
                      itemStyle={{ color: '#fff' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="chart-legend">
                <div className="legend-item"><span className="dot bg-success"></span>Positive</div>
                <div className="legend-item"><span className="dot bg-danger"></span>Negative</div>
                <div className="legend-item"><span className="dot bg-neutral"></span>Neutral</div>
              </div>
            </div>

            <div className="chart-card glass p-6 fade-up" style={{ animationDelay: '0.2s' }}>
              <h3 className="chart-title">Word Frequency Analysis</h3>
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data.word_frequency} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="rgba(255,255,255,0.1)" />
                    <XAxis type="number" stroke="rgba(255,255,255,0.5)" />
                    <YAxis dataKey="word" type="category" width={80} stroke="rgba(255,255,255,0.5)" />
                    <Tooltip
                      cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                    <Bar dataKey="count" fill="url(#colorGradient)" radius={[0, 4, 4, 0]} />
                    <defs>
                      <linearGradient id="colorGradient" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="chart-card glass p-6 col-span-2 fade-up" style={{ animationDelay: '0.3s' }}>
              <h3 className="chart-title">Sentiment Score Trends (Mock Timeline)</h3>
              <div className="chart-wrapper">
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={data.reviews.slice(0, 30).sort((a, b) => new Date(a.date) - new Date(b.date))}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(255,255,255,0.1)" />
                    <XAxis dataKey="date" stroke="rgba(255,255,255,0.5)" tick={{ fontSize: 12 }} />
                    <YAxis stroke="rgba(255,255,255,0.5)" domain={[-1, 1]} />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                    <Line type="monotone" dataKey="score" stroke="#8b5cf6" strokeWidth={3} dot={{ r: 3, fill: '#8b5cf6' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </section>

          <section className="reviews-section fade-up" style={{ animationDelay: '0.4s' }}>
            <h2 className="section-title">Latest Reviews Analysis</h2>
            <div className="reviews-grid">
              {data.reviews.slice(0, 8).map(review => (
                <div key={review.id} className={`review-card glass ${review.sentiment}`}>
                  <div className="review-header">
                    <div className="rating">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} size={16} className={i < review.rating ? "star-filled" : "star-empty"} />
                      ))}
                    </div>
                    <div className={`sentiment-badge badge-${review.sentiment}`}>
                      {review.sentiment === 'positive' && <ThumbsUp size={14} />}
                      {review.sentiment === 'negative' && <ThumbsDown size={14} />}
                      {review.sentiment === 'neutral' && <Minus size={14} />}
                      <span>{review.sentiment}</span>
                    </div>
                  </div>
                  <p className="review-text">"{review.text}"</p>
                  <div className="review-footer">
                    <span className="source source-badge">{review.source}</span>
                    <span className="date text-muted">{review.date}</span>
                    <span className="score text-muted">Score: {review.score.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}

export default App;
