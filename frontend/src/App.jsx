import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/layout/Layout';
import LandingPage from './pages/LandingPage';
import DocsPage from './pages/DocsPage';
import PlaygroundPage from './pages/PlaygroundPage';
import BenchmarksPage from './pages/BenchmarksPage';
import VectorSpacePage from './pages/VectorSpacePage';
import MonitorPage from './pages/MonitorPage';
import AboutPage from './pages/AboutPage';
import ConnectPage from './pages/ConnectPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/docs" element={<DocsPage />} />
          <Route path="/docs/:slug" element={<DocsPage />} />
          <Route path="/lab" element={<PlaygroundPage />} />
          <Route path="/benchmarks" element={<BenchmarksPage />} />
          <Route path="/space" element={<VectorSpacePage />} />
          <Route path="/runs" element={<MonitorPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/connect" element={<ConnectPage />} />
          <Route path="*" element={<LandingPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
