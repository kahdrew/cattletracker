import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import CattleList from './pages/CattleList';
import CattleDetail from './pages/CattleDetail';
import BreedingEvents from './pages/BreedingEvents';
import Pregnancies from './pages/Pregnancies';
import Nutrition from './pages/Nutrition';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/cattle" element={<CattleList />} />
        <Route path="/cattle/:id" element={<CattleDetail />} />
        <Route path="/breeding" element={<BreedingEvents />} />
        <Route path="/pregnancies" element={<Pregnancies />} />
        <Route path="/nutrition" element={<Nutrition />} />
      </Routes>
    </Layout>
  );
}
