import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

import React from 'react';

class ErrorBoundary extends React.Component {
 constructor(props) {
 super(props);
 this.state = { hasError: false, error: null, errorInfo: null };
 }

 static getDerivedStateFromError(error) {
 return { hasError: true };
 }

 componentDidCatch(error, errorInfo) {
 this.setState({ error, errorInfo });
 console.error("ErrorBoundary caught an error", error, errorInfo);
 }

 render() {
 if (this.state.hasError) {
 return (
 <div style={{ padding: '20px', background: 'black', color: 'red', minHeight: '100vh', fontFamily: 'monospace' }}>
 <h2>React Crash!</h2>
 <p>{this.state.error && this.state.error.toString()}</p>
 <pre style={{ whiteSpace: 'pre-wrap' }}>{this.state.errorInfo && this.state.errorInfo.componentStack}</pre>
 </div>
 );
 }
 return this.props.children;
 }
}

createRoot(document.getElementById('root')).render(
 <StrictMode>
 <ErrorBoundary>
 <App />
 </ErrorBoundary>
 </StrictMode>,
)

// Trigger HMR 2
