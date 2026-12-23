import { Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './pages/Home';
import Reaper from './pages/Reaper';
import WhyBattery from './pages/WhyBattery';
import HowToBuy from './pages/HowToBuy';
import About from './pages/About';
import Faq from './pages/Faq';
import Contact from './pages/Contact';
import NotFound from './pages/NotFound';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';
import CustomPage from './pages/CustomPage';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="byjo-harvester-reaper" element={<Reaper />} />
        <Route path="why-battery" element={<WhyBattery />} />
        <Route path="how-to-buy" element={<HowToBuy />} />
        <Route path="about" element={<About />} />
        <Route path="faq" element={<Faq />} />
        <Route path="contact" element={<Contact />} />
        <Route path="blog" element={<Blog />} />
        <Route path="blog/:slug" element={<BlogPost />} />
        <Route path=":slug" element={<CustomPage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
