import { useState, useEffect } from 'react';

export default function Home() {
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [battleDetails, setBattleDetails] = useState(null);
  const [showBattleDetails, setShowBattleDetails] = useState(false);

  useEffect(() => {
    fetchTopics();
    
    // Set up automatic refresh every 12 hours
    const setupAutoRefresh = () => {
      const now = new Date();
      const nextRefresh = getNextRefreshDateTime();
      const timeUntilRefresh = nextRefresh.getTime() - now.getTime();
      
      // Set timeout for next refresh
      const timeoutId = setTimeout(() => {
        fetchTopics();
        setupAutoRefresh(); // Schedule next refresh
      }, timeUntilRefresh);
      
      return timeoutId;
    };
    
    const timeoutId = setupAutoRefresh();
    
    // Cleanup timeout on unmount
    return () => clearTimeout(timeoutId);
  }, []);

  // Calculate next refresh time (every 12 hours UTC)
  const getNextRefreshDateTime = () => {
    const now = new Date();
    const utcHour = now.getUTCHours();
    
    // Determine next refresh hour (00:00 or 12:00 UTC)
    let nextHour;
    if (utcHour < 12) {
      nextHour = 12; // Next refresh at 12:00 UTC
    } else {
      nextHour = 24; // Next refresh at 00:00 UTC (next day)
    }
    
    const nextRefresh = new Date(now);
    nextRefresh.setUTCHours(nextHour, 0, 0, 0); // Set to exact hour
    
    return nextRefresh;
  };

  // Format next refresh time for display
  const getNextRefreshTime = () => {
    const nextRefresh = getNextRefreshDateTime();
    return nextRefresh.toLocaleString('en-US', {
      timeZone: 'UTC',
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      timeZoneName: 'short'
    });
  };

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/news/trending-topics');
      const data = await response.json();
      
      if (data.success) {
        setTopics(data.topics);
      } else {
        setError(data.error);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createBattle = async (topic) => {
    try {
      const response = await fetch('/api/battle/create-battle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          category: 'politics',
          country: 'us'
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        setBattleDetails(data.battle);
        setShowBattleDetails(true);
      } else {
        alert(`Error: ${data.error}`);
      }
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  return (
    <div style={{ 
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #0052FF 0%, #00D4FF 100%)',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      padding: '0',
      margin: '0'
    }}>
      {/* Header */}
      <div style={{
        background: 'rgba(255, 255, 255, 0.1)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '20px 0'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
          <div style={{ textAlign: 'center' }}>
            <h1 style={{ 
              color: 'white', 
              fontSize: '2.5rem', 
              fontWeight: '700',
              margin: '0 0 10px 0',
              textShadow: '0 2px 4px rgba(0, 0, 0, 0.3)'
            }}>
              🥊 Cast Battle
            </h1>
            <p style={{ 
              color: 'rgba(255, 255, 255, 0.9)', 
              fontSize: '1.1rem',
              margin: '0',
              fontWeight: '300'
            }}>
              Daily debates with $BATTLE token rewards
            </p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 20px' }}>
        {/* Today's Topic Section */}
        <div style={{
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '20px',
          padding: '30px',
          marginBottom: '30px',
          boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
          border: '1px solid rgba(255, 255, 255, 0.3)'
        }}>
          <div style={{ textAlign: 'center', marginBottom: '30px' }}>
            <h2 style={{ 
              color: '#0052FF', 
              fontSize: '1.8rem', 
              margin: '0 0 10px 0',
              fontWeight: '600'
            }}>
              🔥 Today's Battle Topic
            </h2>
            <p style={{ 
              color: '#666', 
              fontSize: '14px',
              margin: '0 0 5px 0'
            }}>
              Based on trending world news • Auto-refreshes every 12 hours
            </p>
            <p style={{ 
              color: '#999', 
              fontSize: '12px',
              margin: '0'
            }}>
              Next refresh: {getNextRefreshTime()}
            </p>
          </div>

          {loading && (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{
                display: 'inline-block',
                width: '40px',
                height: '40px',
                border: '4px solid #f3f3f3',
                borderTop: '4px solid #0052FF',
                borderRadius: '50%',
                animation: 'spin 1s linear infinite'
              }}></div>
              <p style={{ color: '#666', marginTop: '15px' }}>Loading today's topic...</p>
            </div>
          )}
          
          {error && (
            <div style={{ 
              color: '#dc3545', 
              backgroundColor: '#f8d7da', 
              border: '1px solid #f5c6cb', 
              padding: '15px', 
              borderRadius: '10px', 
              marginBottom: '20px',
              textAlign: 'center'
            }}>
              ⚠️ Error loading topic: {error}
            </div>
          )}

          {topics.map((topic, index) => (
            <div 
              key={topic.id || index}
              style={{ 
                background: 'linear-gradient(135deg, #0052FF 0%, #00D4FF 100%)',
                borderRadius: '20px', 
                padding: '30px',
                color: 'white',
                boxShadow: '0 10px 30px rgba(0, 82, 255, 0.3)',
                border: '1px solid rgba(255, 255, 255, 0.2)'
              }}
            >
              <div style={{ marginBottom: '25px' }}>
                <h3 style={{ 
                  margin: '0 0 15px 0', 
                  fontSize: '1.5rem',
                  fontWeight: '600',
                  textShadow: '0 2px 4px rgba(0, 0, 0, 0.2)'
                }}>
                  {topic.title}
                </h3>
                
                <div style={{ 
                  display: 'flex', 
                  gap: '20px', 
                  marginBottom: '20px',
                  flexWrap: 'wrap'
                }}>
                  <div style={{ 
                    background: 'rgba(255, 255, 255, 0.2)',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}>
                    📰 {topic.source}
                  </div>
                  <div style={{ 
                    background: 'rgba(255, 255, 255, 0.2)',
                    padding: '8px 16px',
                    borderRadius: '20px',
                    fontSize: '14px',
                    fontWeight: '500'
                  }}>
                    🏷️ {topic.category}
                  </div>
                </div>
                
                <p style={{ 
                  fontSize: '16px',
                  lineHeight: '1.6',
                  margin: '0 0 20px 0',
                  opacity: '0.95'
                }}>
                  {topic.description}
                </p>
              </div>
              
              {topic.debatePoints && (
                <div style={{ marginBottom: '30px' }}>
                  <h4 style={{ 
                    color: 'white', 
                    marginBottom: '20px',
                    fontSize: '1.2rem',
                    fontWeight: '600'
                  }}>
                    💬 Key Arguments
                  </h4>
                  <div style={{ display: 'grid', gap: '15px' }}>
                    {Object.keys(topic.debatePoints).map(side => (
                      <div key={side} style={{ 
                        background: 'rgba(255, 255, 255, 0.15)',
                        padding: '20px', 
                        borderRadius: '15px',
                        border: '1px solid rgba(255, 255, 255, 0.2)'
                      }}>
                        <h5 style={{ 
                          color: 'white', 
                          margin: '0 0 15px 0',
                          fontSize: '1.1rem',
                          fontWeight: '600'
                        }}>
                          {side}
                        </h5>
                        <ul style={{ margin: '0', paddingLeft: '20px' }}>
                          {topic.debatePoints[side].map((point, i) => (
                            <li key={i} style={{ 
                              marginBottom: '8px',
                              fontSize: '14px',
                              lineHeight: '1.5',
                              opacity: '0.9'
                            }}>
                              {point}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              <button 
                onClick={() => createBattle(topic)}
                style={{ 
                  width: '100%',
                  padding: '18px 30px', 
                  background: 'rgba(255, 255, 255, 0.2)',
                  color: 'white', 
                  border: '2px solid rgba(255, 255, 255, 0.3)', 
                  borderRadius: '15px',
                  cursor: 'pointer',
                  fontSize: '18px',
                  fontWeight: '600',
                  transition: 'all 0.3s ease',
                  backdropFilter: 'blur(10px)'
                }}
                onMouseOver={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.3)';
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseOut={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                🥊 Create Today's Battle
              </button>
            </div>
          ))}
        </div>

        {/* Battle Details Modal */}
        {showBattleDetails && battleDetails && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.95)',
            borderRadius: '20px',
            padding: '30px',
            marginBottom: '30px',
            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
            border: '1px solid rgba(255, 255, 255, 0.3)'
          }}>
            <div style={{ textAlign: 'center', marginBottom: '25px' }}>
              <h2 style={{ 
                color: '#00D4FF', 
                fontSize: '1.8rem', 
                margin: '0 0 10px 0',
                fontWeight: '600'
              }}>
                🎉 Battle Created!
              </h2>
              <p style={{ color: '#666', margin: '0' }}>
                Your battle is now live and ready for participants
              </p>
            </div>
            
            <div style={{ 
              background: 'linear-gradient(135deg, #00D4FF 0%, #0052FF 100%)',
              borderRadius: '15px',
              padding: '25px',
              color: 'white',
              marginBottom: '25px'
            }}>
              <h3 style={{ 
                color: 'white', 
                marginBottom: '15px',
                fontSize: '1.3rem',
                fontWeight: '600'
              }}>
                📋 Battle Details
              </h3>
              <div style={{ display: 'grid', gap: '10px' }}>
                <p style={{ margin: '0', fontSize: '14px' }}>
                  <strong>Topic:</strong> {battleDetails.topic}
                </p>
                <p style={{ margin: '0', fontSize: '14px' }}>
                  <strong>Battle ID:</strong> {battleDetails.id}
                </p>
                <p style={{ margin: '0', fontSize: '14px' }}>
                  <strong>Source:</strong> {battleDetails.source}
                </p>
                <p style={{ margin: '0', fontSize: '14px' }}>
                  <strong>Category:</strong> {battleDetails.category}
                </p>
                <p style={{ margin: '0', fontSize: '14px' }}>
                  <strong>Status:</strong> {battleDetails.status}
                </p>
                <p style={{ margin: '0', fontSize: '14px' }}>
                  <strong>Ends:</strong> {new Date(battleDetails.endTime).toLocaleString()}
                </p>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '15px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button 
                onClick={() => window.open(`/api/frame/battle-announcement`, '_blank')}
                style={{ 
                  padding: '15px 25px', 
                  background: 'linear-gradient(135deg, #0052FF 0%, #00D4FF 100%)',
                  color: 'white', 
                  border: 'none', 
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 10px 20px rgba(0, 82, 255, 0.3)';
                }}
                onMouseOut={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = 'none';
                }}
              >
                🔗 Open Farcaster Frame
              </button>
              <button 
                onClick={() => setShowBattleDetails(false)}
                style={{ 
                  padding: '15px 25px', 
                  background: 'rgba(108, 117, 125, 0.1)',
                  color: '#6c757d', 
                  border: '2px solid #6c757d', 
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '600',
                  transition: 'all 0.3s ease'
                }}
                onMouseOver={(e) => {
                  e.target.style.background = '#6c757d';
                  e.target.style.color = 'white';
                }}
                onMouseOut={(e) => {
                  e.target.style.background = 'rgba(108, 117, 125, 0.1)';
                  e.target.style.color = '#6c757d';
                }}
              >
                ✖️ Close
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Add CSS for spinner animation */}
      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}