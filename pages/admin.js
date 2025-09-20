import { useState, useEffect } from 'react';

export default function Admin() {
  const [winnerMethod, setWinnerMethod] = useState(null);
  const [winnerStats, setWinnerStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchWinnerMethod();
  }, []);

  const fetchWinnerMethod = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/battle/winner-method');
      const data = await response.json();
      
      if (data.success && data.currentMethod) {
        setWinnerMethod(data.currentMethod);
        setWinnerStats(data.stats);
      } else {
        console.error('Failed to fetch winner method:', data.error);
      }
    } catch (err) {
      console.error('Error fetching winner method:', err);
    } finally {
      setLoading(false);
    }
  };

  const changeWinnerMethod = async (method) => {
    try {
      const response = await fetch('/api/battle/winner-method', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ method }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setWinnerMethod(data);
        fetchWinnerMethod(); // Refresh stats
        alert(`Winner method changed to: ${data.description}`);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  if (loading) {
    return (
      <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
        <h1>🔧 Admin Panel</h1>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>🔧 Admin Panel</h1>
      <p>Cast Battle Frame Administration</p>
      
      <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#f8f9fa', borderRadius: '10px', border: '1px solid #dee2e6' }}>
        <h2>🏆 Winner Selection Method</h2>
        <div style={{ marginBottom: '15px' }}>
          <p><strong>Current Method:</strong> {winnerMethod?.description || 'Loading...'}</p>
          {winnerStats && (
            <div style={{ fontSize: '14px', color: '#666' }}>
              <p>📊 Stats: {winnerStats.endedBattles} battles ended, {winnerStats.averageParticipants} avg participants</p>
            </div>
          )}
        </div>
        
        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {winnerMethod?.availableMethods && Object.entries(winnerMethod.availableMethods).map(([key, description]) => (
            <button
              key={key}
              onClick={() => changeWinnerMethod(key)}
              style={{
                padding: '8px 16px',
                backgroundColor: winnerMethod.method === key ? '#28a745' : '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '12px'
              }}
            >
              {description}
            </button>
          ))}
        </div>
        
        <div style={{ marginTop: '15px', fontSize: '12px', color: '#666' }}>
          <p><strong>Random:</strong> Fair selection from all participants</p>
          <p><strong>Votes:</strong> Most popular cast wins</p>
          <p><strong>Hybrid:</strong> Random from top 25% voted casts</p>
          <p><strong>Quality:</strong> AI-scored best content wins</p>
        </div>
      </div>

      <div style={{ marginTop: '30px', padding: '20px', backgroundColor: '#e9ecef', borderRadius: '10px' }}>
        <h2>🔗 Admin API Endpoints</h2>
        <p>Administrative endpoints for system configuration:</p>
        <ul>
          <li><a href="/api/battle/winner-method" target="_blank">Winner Method API</a></li>
          <li><a href="/api/battle/create-battle" target="_blank">Create Battle API</a></li>
          <li><a href="/api/news/trending-topics" target="_blank">Trending Topics API</a></li>
        </ul>
      </div>

      <div style={{ marginTop: '20px', padding: '20px', backgroundColor: '#d1ecf1', borderRadius: '10px' }}>
        <h2>📊 System Status</h2>
        <p>Current system configuration and statistics:</p>
        {winnerStats && (
          <div style={{ fontSize: '14px' }}>
            <p>• Total Battles: {winnerStats.totalBattles}</p>
            <p>• Ended Battles: {winnerStats.endedBattles}</p>
            <p>• Average Participants: {winnerStats.averageParticipants}</p>
            <p>• Average Votes: {winnerStats.averageVotes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
