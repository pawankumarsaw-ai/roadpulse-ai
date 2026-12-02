import { useState, useEffect } from 'react';
import './App.css';
import MapView from './MapView'; 

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState('');

  const [activeTab, setActiveTab] = useState('Report');
  const [description, setDescription] = useState('');
  const [hazardType, setHazardType] = useState('Auto-detect (AI)');
  const [image, setImage] = useState(null); 
  const [issues, setIssues] = useState([]);
  const [message, setMessage] = useState('');
  const [routeResult, setRouteResult] = useState(null);

  const fetchIssues = async () => {
    try {
      const response = await fetch('http://localhost:8080/api/issues/sorted');
      const data = await response.json();
      setIssues(data);
    } catch (error) {
      console.error("Error fetching issues:", error);
    }
  };

  useEffect(() => {
    if (isLoggedIn) fetchIssues();
  }, [isLoggedIn]);

  const handleAuth = async (e) => {
    e.preventDefault();
    const url = isRegistering ? 'http://localhost:8080/api/auth/register' : 'http://localhost:8080/api/auth/login';
    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await response.text();
      if (data.includes("successful") || data.includes("registered")) {
        setAuthMessage(`✅ ${data}`);
        if (!isRegistering) setIsLoggedIn(true);
        else setIsRegistering(false);
      } else {
        setAuthMessage(`❌ ${data}`);
      }
    } catch (error) {
      setAuthMessage('❌ Error connecting to backend.');
    }
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setEmail('');
    setPassword('');
    setAuthMessage('');
  };

  const handleAIDetect = async () => {
    if (!image) {
      setMessage('❌ Please select an image first.');
      return;
    }
    setMessage('🤖 AI is analyzing the image...');
    const formData = new FormData();
    formData.append('file', image);
    try {
      const response = await fetch('http://localhost:8080/api/issues/detect', { method: 'POST', body: formData });
      const textData = await response.text(); 
      const data = JSON.parse(textData); 
      setMessage(`🤖 AI Result: ${data.message} | Priority: ${data.priority}`);
    } catch (error) {
      setMessage('❌ Error connecting to AI service.');
    }
  };

  const handleSubmitIssue = async (e) => {
    e.preventDefault();
    setMessage('Analyzing and Uploading...');
    let imageUrl = null;
    let finalPriority = "Medium"; 

    if (image) {
      try {
        const formData = new FormData();
        formData.append('file', image);
        const aiResponse = await fetch('http://localhost:8080/api/issues/detect', { method: 'POST', body: formData });
        const aiData = JSON.parse(await aiResponse.text());
        if (aiData.priority) finalPriority = aiData.priority;
      } catch (error) {
        console.log("AI check failed, using default priority");
      }

      const formData = new FormData();
      formData.append('file', image);
      try {
        const uploadResponse = await fetch('http://localhost:8080/api/upload', { method: 'POST', body: formData });
        if (uploadResponse.ok) imageUrl = await uploadResponse.text();
      } catch (error) {
        setMessage('❌ Error uploading image.');
        return;
      }
    }

    const newIssue = {
      description: description,
      latitude: 12.9716,
      longitude: 77.5946,
      imageUrl: imageUrl,
      priority: finalPriority
    };

    try {
      const response = await fetch('http://localhost:8080/api/issues', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newIssue),
      });
      if (response.ok) {
        setMessage('✅ Report submitted successfully!');
        setDescription('');
        setImage(null);
        fetchIssues(); 
      } else {
        setMessage('❌ Failed to submit report.');
      }
    } catch (error) {
      setMessage('❌ Error connecting to backend.');
    }
  };

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      await fetch(`http://localhost:8080/api/issues/${id}/status?status=${newStatus}`, { method: 'PATCH' });
      fetchIssues(); 
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const handleCompareRoutes = () => {
    const activeHazards = issues.filter(i => i.status !== 'RESOLVED').length;
    setRouteResult({
      fastest: { time: 56, hazards: activeHazards },
      safer: { time: 73, hazards: 0 }
    });
  };

  if (!isLoggedIn) {
    return (
      <div style={{ padding: '40px', fontFamily: 'Arial', maxWidth: '400px', margin: '0 auto', backgroundColor: '#0a0f1c', minHeight: '100vh', color: 'white' }}>
        <div style={{ textAlign: 'center', marginBottom: '30px' }}>
          <h1 style={{ color: '#06b6d4', fontSize: '36px', fontWeight: 'bold', margin: 0, letterSpacing: '2px' }}>ROADPULSE <span style={{ color: 'white' }}>AI</span></h1>
          <p style={{ color: '#9ca3af', marginTop: '5px', fontSize: '14px' }}>{isRegistering ? 'Create an Account' : 'Login to your account'}</p>
        </div>
        <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column' }}>
          <label>Email:</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ padding: '10px', marginBottom: '10px', border: '1px solid #334155', backgroundColor: '#0f172a', color: 'white', borderRadius: '4px' }} required />
          <label>Password:</label>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} style={{ padding: '10px', marginBottom: '20px', border: '1px solid #334155', backgroundColor: '#0f172a', color: 'white', borderRadius: '4px' }} required />
          <button type="submit" style={{ padding: '12px', backgroundColor: '#06b6d4', color: 'black', fontWeight: 'bold', border: 'none', cursor: 'pointer', borderRadius: '4px' }}>{isRegistering ? 'Register' : 'Login'}</button>
        </form>
        <p style={{ marginTop: '20px', textAlign: 'center', cursor: 'pointer', color: '#06b6d4' }} onClick={() => setIsRegistering(!isRegistering)}>{isRegistering ? 'Already have an account? Login' : 'New user? Register here'}</p>
        {authMessage && <p style={{ textAlign: 'center', fontWeight: 'bold', color: authMessage.includes('✅') ? '#10b981' : '#ef4444' }}>{authMessage}</p>}
      </div>
    );
  }

  return (
    <div className="container">
      <div className="header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1>ROADPULSE <span style={{ color: '#06b6d4' }}>AI</span></h1>
          <span className="badge">CTGRl</span>
        </div>
        <button onClick={handleLogout} style={{ padding: '8px 16px', backgroundColor: '#ef4444', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
      </div>

      <div style={{ display: 'flex', gap: '15px', marginTop: '20px' }}>
        <div className="tab-btn" style={{ borderColor: '#3b82f6', color: '#3b82f6' }}>Open {issues.filter(i => i.status === 'REPORTED').length}</div>
        <div className="tab-btn" style={{ borderColor: '#10b981', color: '#10b981' }}>Resolved {issues.filter(i => i.status === 'RESOLVED').length}</div>
        <div className="tab-btn" style={{ borderColor: '#ef4444', color: '#ef4444' }}>High priority {issues.filter(i => i.priority === 'High').length}</div>
      </div>

      <div className="tabs">
        {['Report', 'Authority', 'Routes'].map((tab) => (
          <button key={tab} className={`tab-btn ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>{tab}</button>
        ))}
      </div>

      {activeTab === 'Report' && (
        <div className="card">
          <h3>Report an Issue</h3>
          <form onSubmit={handleSubmitIssue} style={{ marginTop: '20px' }}>
            <div className="section-title">1 · PHOTO EVIDENCE</div>
            <input type="file" className="input-field" onChange={(e) => setImage(e.target.files[0])} accept="image/*" />
            <div className="section-title">2 · LOCATION</div>
            <button type="button" className="tab-btn" style={{ marginBottom: '20px' }}>Use my location (demo)</button>
            <div className="section-title">3 · HAZARD TYPE</div>
            <select className="input-field" value={hazardType} onChange={(e) => setHazardType(e.target.value)}>
              <option>Auto-detect (AI)</option>
              <option>Pothole</option>
              <option>Waterlogging</option>
              <option>Obstacle</option>
            </select>
            <div className="section-title">4 · DESCRIPTION</div>
            <textarea className="input-field" rows="3" placeholder="e.g. Deep pothole near the bus stop" value={description} onChange={(e) => setDescription(e.target.value)}></textarea>
            <button type="button" onClick={handleAIDetect} className="tab-btn" style={{ marginBottom: '15px', backgroundColor: '#8b5cf6', color: 'white', border: 'none', width: '100%' }}>🤖 Test AI Detection</button>
            <button type="submit" className="primary-btn" style={{ width: '100%' }}>Submit report</button>
            {message && <p style={{ marginTop: '15px', color: message.includes('✅') || message.includes('🤖') ? '#10b981' : '#ef4444', textAlign: 'center' }}>{message}</p>}
          </form>
        </div>
      )}

      {activeTab === 'Authority' && (
        <div className="card">
          <h3>Authority Dashboard</h3>
          <p style={{ color: '#9ca3af', marginTop: '10px', marginBottom: '20px' }}>Manage citizen reports and update their status.</p>
          {issues.length === 0 ? <p style={{ color: '#9ca3af' }}>No reports to display.</p> : (
            issues.map((issue) => (
              <div key={issue.id} style={{ border: '1px solid #334155', borderRadius: '8px', padding: '15px', marginBottom: '15px', backgroundColor: '#0f172a', display: 'flex', gap: '15px', alignItems: 'flex-start' }}>
                {issue.imageUrl && <img src={issue.imageUrl} alt="Pothole" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '6px', border: '1px solid #475569' }} />}
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                    <div>
                      <h4 style={{ margin: 0 }}>RP-{issue.id} · {issue.description}</h4>
                      <span style={{ fontSize: '12px', fontWeight: 'bold', color: issue.priority === 'High' ? '#ef4444' : (issue.priority === 'Medium' ? '#f59e0b' : '#10b981') }}>{issue.priority || 'Unknown'} Priority</span>
                    </div>
                    <span style={{ color: issue.status === 'REPORTED' ? '#f59e0b' : (issue.status === 'IN_PROGRESS' ? '#3b82f6' : '#10b981'), fontWeight: 'bold' }}>{issue.status}</span>
                  </div>
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <button onClick={() => handleStatusUpdate(issue.id, 'IN_PROGRESS')} style={{ padding: '6px 12px', backgroundColor: '#3b82f6', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Mark In Progress</button>
                    <button onClick={() => handleStatusUpdate(issue.id, 'RESOLVED')} style={{ padding: '6px 12px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Mark Resolved</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'Routes' && (
        <div className="card">
          <h3>Compare Routes</h3>
          <p style={{ color: '#9ca3af', marginTop: '10px', marginBottom: '20px' }}>Compare two routes from A to B using open hazards on the map.</p>
          <div style={{ display: 'flex', gap: '10px', marginBottom: '20px' }}>
            <button onClick={handleCompareRoutes} className="primary-btn" style={{ flex: 1 }}>Compare routes</button>
            <button onClick={() => setRouteResult(null)} className="tab-btn" style={{ flex: 1 }}>Clear</button>
          </div>
          {routeResult && (
            <div style={{ borderLeft: '4px solid #06b6d4', paddingLeft: '15px', marginTop: '20px' }}>
              <h4 style={{ color: '#06b6d4', marginBottom: '10px' }}>Fastest · ~{routeResult.fastest.time} min</h4>
              <p style={{ color: '#9ca3af', marginBottom: '20px' }}>{routeResult.fastest.hazards} open hazards on the way.</p>
              <h4 style={{ color: '#10b981', marginBottom: '10px' }}>Fewer reported hazards · ~{routeResult.safer.time} min</h4>
              <p style={{ color: '#9ca3af', marginBottom: '20px' }}>{routeResult.safer.hazards} open hazards on the way.</p>
              <div style={{ backgroundColor: '#1e293b', padding: '15px', borderRadius: '8px' }}>
                <strong>Suggestion:</strong> Fewer-hazards route — about {routeResult.safer.time - routeResult.fastest.time} min longer but avoids {routeResult.fastest.hazards} hazards.
              </div>
            </div>
          )}
          <p style={{ color: '#9ca3af', fontSize: '12px', marginTop: '20px' }}>Route times are a simple distance model for the demo.</p>
        </div>
      )}

      <div className="map-container">
        <MapView issues={issues} />
      </div>
    </div>
  );
}

export default App;