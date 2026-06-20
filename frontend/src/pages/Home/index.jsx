import Navbar from '../../components/layout/Navbar';
import HeroSection from '../../components/home/HeroSection';
import FloatingShapes from '../../components/home/FloatingShapes';
import WaveBackground from '../../components/home/WaveBackground';
import '../../styles/global.css';

export default function Home() {
  return (
    <div className="home-container">
      <FloatingShapes />
      <Navbar />
      <HeroSection />
      <WaveBackground />
    </div>
  );
}