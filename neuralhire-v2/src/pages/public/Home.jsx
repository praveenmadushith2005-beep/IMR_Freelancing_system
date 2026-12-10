
import Navbar from '../../components/common/navbar.jsx';
import Footer from '../../components/common/Footer.jsx';

import Hero from '../../components/home/Hero.jsx';
import Services from '../../components/home/Services.jsx';
import FeaturedProjects from '../../components/home/FeaturedProjects.jsx';
import FeaturedFreelancers from '../../components/home/FeaturedFreelancers.jsx';
import HowItWorks from '../../components/home/HowItWorks.jsx';
import CallToAction from '../../components/home/CallToAction.jsx';

function Home() {
  return (
    <>
      <Navbar />

      <main>
        <Hero />
        <Services />
        <FeaturedProjects />
        <FeaturedFreelancers />
        <HowItWorks />
        <CallToAction />
      </main>

      <Footer />
    </>
  );
}

export default Home;
